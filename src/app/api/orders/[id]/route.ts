import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: {
      items: { include: { customRacket: { include: { components: true } } } },
      payments: true,
      shippingMethod: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) return NextResponse.json({ error: "ไม่พบคำสั่งซื้อ" }, { status: 404 });
  if (user.role !== "ADMIN" && order.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      ...order,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      shippingCost: Number(order.shippingCost),
      totalAmount: Number(order.totalAmount),
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();

  const order = await prisma.order.findUnique({
    where: { id },
    include: { payments: true },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Customer uploading payment slip
  if (user.role !== "ADMIN") {
    if (order.userId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (body.slipUrl) {
      const payment = order.payments[0];
      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { slipUrl: body.slipUrl, status: PaymentStatus.PENDING },
        });
      }
      const updated = await prisma.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.PAYMENT_VERIFICATION },
      });
      return NextResponse.json({ order: updated });
    }
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Admin updates status / tracking / payment verification
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: body.status ? (body.status as OrderStatus) : order.status,
      trackingNumber: body.trackingNumber !== undefined ? body.trackingNumber : order.trackingNumber,
    },
  });

  if (body.verifyPayment && order.payments[0]) {
    await prisma.payment.update({
      where: { id: order.payments[0].id },
      data: {
        status: PaymentStatus.VERIFIED,
        verifiedAt: new Date(),
        transactionRef: body.transactionRef || `ADMIN-VERIFIED-${Date.now()}`,
      },
    });
    if (updated.status === OrderStatus.PENDING_PAYMENT || updated.status === OrderStatus.PAYMENT_VERIFICATION) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.PREPARING_ORDER },
      });
    }
  }

  return NextResponse.json({ order: updated });
}
