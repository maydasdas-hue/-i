import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEMO_COUPONS } from "@/lib/demo-data";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "กรุณากรอกโค้ดส่วนลด" }, { status: 400 });
    }

    const upperCode = String(code).trim().toUpperCase();
    const sub = Number(subtotal || 0);

    if (!process.env.DATABASE_URL) {
      const dc = DEMO_COUPONS.find((c) => c.code === upperCode);
      if (!dc) return NextResponse.json({ error: "ไม่พบโค้ดส่วนลดนี้" }, { status: 404 });
      if (sub < dc.minOrderAmount) {
        return NextResponse.json({ error: `ยอดสั่งซื้อขั้นต่ำคือ ฿${dc.minOrderAmount.toLocaleString()}` }, { status: 400 });
      }
      const discountAmount =
        dc.type === "PERCENTAGE" ? Math.round((sub * dc.value) / 100) : dc.type === "FIXED" ? Math.min(sub, dc.value) : 0;
      return NextResponse.json({
        coupon: { ...dc, discountAmount, freeShipping: dc.type === "FREE_SHIPPING" },
      });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: upperCode },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: "ไม่พบโค้ดส่วนลดนี้หรือโค้ดหมดอายุแล้ว" }, { status: 404 });
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: "โค้ดส่วนลดหมดอายุแล้ว" }, { status: 400 });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: "โค้ดส่วนลดถูกใช้ครบจำนวนสิทธิ์แล้ว" }, { status: 400 });
    }

    const minAmount = Number(coupon.minOrderAmount);
    if (sub < minAmount) {
      return NextResponse.json(
        { error: `ยอดสั่งซื้อขั้นต่ำสำหรับโค้ดนี้คือ ฿${minAmount.toLocaleString()}` },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.type === "PERCENTAGE") {
      discountAmount = Math.round((sub * Number(coupon.value)) / 100);
    } else if (coupon.type === "FIXED") {
      discountAmount = Math.min(sub, Number(coupon.value));
    }

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: Number(coupon.value),
        description: coupon.description,
        discountAmount,
        freeShipping: coupon.type === "FREE_SHIPPING",
      },
    });
  } catch {
    return NextResponse.json({ error: "ไม่สามารถตรวจสอบโค้ดส่วนลดได้" }, { status: 500 });
  }
}
