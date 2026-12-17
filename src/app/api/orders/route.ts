import { NextResponse } from "next/server";
import { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { analyzeRacketCompatibility } from "@/lib/compatibility";
import { DEMO_COUPONS, DEMO_PRODUCTS, DEMO_SHIPPING_METHODS } from "@/lib/demo-data";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const where = user.role === "ADMIN" ? {} : { userId: user.id };
  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      shippingMethod: true,
      items: {
        include: {
          customRacket: { include: { components: true } },
        },
      },
      payments: true,
    },
  });

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      discountAmount: Number(o.discountAmount),
      shippingCost: Number(o.shippingCost),
      totalAmount: Number(o.totalAmount),
      items: o.items.map((it) => ({
        ...it,
        unitPrice: Number(it.unitPrice),
        totalPrice: Number(it.totalPrice),
      })),
      payments: o.payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      })),
    })),
  });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const {
      items,
      shippingName,
      shippingPhone,
      shippingAddress,
      shippingMethodId,
      paymentMethod,
      couponCode,
      slipUrl,
      notes,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "ตะกร้าสินค้าว่างเปล่า" }, { status: 400 });
    }
    if (!shippingName || !shippingPhone || !shippingAddress || !shippingMethodId) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลจัดส่งให้ครบถ้วน" }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      const demoShip = DEMO_SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || DEMO_SHIPPING_METHODS[0];
      let subtotal = 0;
      for (const item of items) {
        const qty = Math.max(1, Number(item.quantity || 1));
        if (item.type === "CUSTOM_RACKET" && item.customRacket) {
          const cr = item.customRacket;
          const b = DEMO_PRODUCTS.find((p) => p.id === cr.bladeId);
          const r = DEMO_PRODUCTS.find((p) => p.id === cr.redRubberId);
          const bk = DEMO_PRODUCTS.find((p) => p.id === cr.blackRubberId);
          const srv = Array.isArray(cr.services)
            ? cr.services.reduce((s: number, x: { price?: number }) => s + Number(x.price || 0), 0)
            : 0;
          subtotal += ((b?.price || 0) + (r?.price || 0) + (bk?.price || 0) + srv) * qty;
        } else {
          const prod = DEMO_PRODUCTS.find((p) => p.id === item.productId);
          subtotal += (prod?.price || Number(item.unitPrice || 0)) * qty;
        }
      }
      let discountAmount = 0;
      let shippingCost = demoShip.baseCost;
      if (couponCode) {
        const c = DEMO_COUPONS.find((x) => x.code === String(couponCode).trim().toUpperCase());
        if (c && subtotal >= c.minOrderAmount) {
          if (c.type === "PERCENTAGE") discountAmount = Math.round((subtotal * c.value) / 100);
          else if (c.type === "FIXED") discountAmount = Math.min(subtotal, c.value);
          else if (c.type === "FREE_SHIPPING") shippingCost = 0;
        }
      }
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
      const orderNumber = `PP-DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
      return NextResponse.json(
        {
          demoMode: true,
          order: {
            id: orderNumber,
            orderNumber,
            status: slipUrl ? "PAYMENT_VERIFICATION" : "PENDING_PAYMENT",
            subtotal,
            discountAmount,
            shippingCost,
            totalAmount,
          },
        },
        { status: 201 }
      );
    }

    const shippingMethod = await prisma.shippingMethod.findUnique({ where: { id: shippingMethodId } });
    if (!shippingMethod) {
      return NextResponse.json({ error: "ไม่พบวิธีจัดส่งที่เลือก" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData: {
        productId?: string;
        variantId?: string;
        customRacketId?: string;
        title: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
      }[] = [];

      for (const item of items) {
        const qty = Math.max(1, Number(item.quantity || 1));

        if (item.type === "CUSTOM_RACKET" && item.customRacket) {
          const cr = item.customRacket;
          const blade = await tx.product.findUnique({ where: { id: cr.bladeId }, include: { attributes: true } });
          const red = await tx.product.findUnique({ where: { id: cr.redRubberId }, include: { attributes: true } });
          const black = await tx.product.findUnique({ where: { id: cr.blackRubberId }, include: { attributes: true } });

          if (!blade || !red || !black) {
            throw new Error("ไม่พบชิ้นส่วนไม้ประกอบบางรายการในระบบ");
          }

          const servicesTotal = Array.isArray(cr.services)
            ? cr.services.reduce((s: number, srv: { price?: number }) => s + Number(srv.price || 0), 0)
            : 0;

          const unitPrice = Number(blade.price) + Number(red.price) + Number(black.price) + servicesTotal;
          const analysis = analyzeRacketCompatibility(
            { name: blade.name, ...blade.attributes },
            { name: red.name, ...red.attributes },
            { name: black.name, ...black.attributes }
          );

          const createdRacket = await tx.customRacket.create({
            data: {
              userId: user?.id ?? null,
              name: cr.name || `Custom: ${blade.name}`,
              totalPrice: unitPrice,
              compatibilityNote: [...analysis.warnings, ...analysis.recommendations].join(" | "),
              speedScore: analysis.speedScore,
              spinScore: analysis.spinScore,
              controlScore: analysis.controlScore,
              components: {
                create: [
                  {
                    role: "BLADE",
                    productId: blade.id,
                    variantId: cr.bladeVariantId || null,
                    label: `${blade.name}${cr.bladeVariantName ? ` (${cr.bladeVariantName})` : ""}`,
                    price: Number(blade.price),
                  },
                  {
                    role: "RED_RUBBER",
                    productId: red.id,
                    variantId: cr.redVariantId || null,
                    label: `${red.name}${cr.redVariantName ? ` (${cr.redVariantName})` : ""}`,
                    price: Number(red.price),
                  },
                  {
                    role: "BLACK_RUBBER",
                    productId: black.id,
                    variantId: cr.blackVariantId || null,
                    label: `${black.name}${cr.blackVariantName ? ` (${cr.blackVariantName})` : ""}`,
                    price: Number(black.price),
                  },
                  ...(Array.isArray(cr.services)
                    ? cr.services.map((srv: { label: string; price?: number }) => ({
                        role: "SERVICE",
                        label: srv.label,
                        price: Number(srv.price || 0),
                      }))
                    : []),
                ],
              },
            },
          });

          // Deduct stock for the 3 components
          for (const part of [
            { productId: blade.id, variantId: cr.bladeVariantId },
            { productId: red.id, variantId: cr.redVariantId },
            { productId: black.id, variantId: cr.blackVariantId },
          ]) {
            const inv = await tx.inventory.findFirst({
              where: part.variantId ? { variantId: part.variantId } : { productId: part.productId },
            });
            if (inv && inv.quantity >= qty) {
              await tx.inventory.update({ where: { id: inv.id }, data: { quantity: { decrement: qty } } });
            }
          }

          subtotal += unitPrice * qty;
          orderItemsData.push({
            customRacketId: createdRacket.id,
            title: createdRacket.name,
            quantity: qty,
            unitPrice,
            totalPrice: unitPrice * qty,
          });
        } else {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (!product) throw new Error("ไม่พบสินค้าในระบบ");

          let priceDelta = 0;
          let variantLabel = "";
          if (item.variantId) {
            const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
            if (variant) {
              priceDelta = Number(variant.priceDelta);
              variantLabel = ` (${variant.name})`;
            }
          }

          const inv = await tx.inventory.findFirst({
            where: item.variantId ? { variantId: item.variantId } : { productId: product.id },
          });
          if (inv && inv.quantity < qty) {
            throw new Error(`สินค้า ${product.name} มีจำนวนไม่เพียงพอ (เหลือ ${inv.quantity})`);
          }
          if (inv) {
            await tx.inventory.update({ where: { id: inv.id }, data: { quantity: { decrement: qty } } });
          }

          const unitPrice = Number(product.price) + priceDelta;
          subtotal += unitPrice * qty;
          orderItemsData.push({
            productId: product.id,
            variantId: item.variantId || undefined,
            title: `${product.name}${variantLabel}`,
            quantity: qty,
            unitPrice,
            totalPrice: unitPrice * qty,
          });
        }
      }

      let discountAmount = 0;
      let shippingCost = Number(shippingMethod.baseCost);
      let appliedCouponCode: string | null = null;

      if (couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: String(couponCode).trim().toUpperCase() },
        });
        if (coupon && coupon.isActive && subtotal >= Number(coupon.minOrderAmount)) {
          appliedCouponCode = coupon.code;
          if (coupon.type === "PERCENTAGE") {
            discountAmount = Math.round((subtotal * Number(coupon.value)) / 100);
          } else if (coupon.type === "FIXED") {
            discountAmount = Math.min(subtotal, Number(coupon.value));
          } else if (coupon.type === "FREE_SHIPPING") {
            shippingCost = 0;
          }
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
      const orderNumber = `PP-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      const methodEnum: PaymentMethod =
        paymentMethod === "CREDIT_CARD"
          ? PaymentMethod.CREDIT_CARD
          : paymentMethod === "BANK_TRANSFER"
          ? PaymentMethod.BANK_TRANSFER
          : paymentMethod === "SLIP_UPLOAD"
          ? PaymentMethod.SLIP_UPLOAD
          : PaymentMethod.PROMPTPAY;

      // Never auto-verify payment without real gateway callback!
      const initialOrderStatus = slipUrl
        ? OrderStatus.PAYMENT_VERIFICATION
        : OrderStatus.PENDING_PAYMENT;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          status: initialOrderStatus,
          subtotal,
          discountAmount,
          shippingCost,
          totalAmount,
          couponCode: appliedCouponCode,
          shippingMethodId: shippingMethod.id,
          shippingName,
          shippingPhone,
          shippingAddress,
          notes: notes || null,
          items: { create: orderItemsData },
          payments: {
            create: {
              method: methodEnum,
              status: PaymentStatus.PENDING,
              amount: totalAmount,
              slipUrl: slipUrl || null,
              note:
                methodEnum === PaymentMethod.CREDIT_CARD || methodEnum === PaymentMethod.PROMPTPAY
                  ? "Demo Gateway Mode: รอการตรวจสอบธุรกรรมจริงหรืออัปโหลดสลิปยืนยัน"
                  : "รอตรวจสอบหลักฐานการโอนเงิน",
            },
          },
        },
        include: { items: true, payments: true },
      });

      return order;
    });

    return NextResponse.json(
      {
        order: {
          ...result,
          subtotal: Number(result.subtotal),
          discountAmount: Number(result.discountAmount),
          shippingCost: Number(result.shippingCost),
          totalAmount: Number(result.totalAmount),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "ไม่สามารถสร้างคำสั่งซื้อได้" },
      { status: 400 }
    );
  }
}
