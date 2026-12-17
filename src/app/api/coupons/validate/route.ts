import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "กรุณากรอกโค้ดส่วนลด" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: String(code).trim().toUpperCase() },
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

    const sub = Number(subtotal || 0);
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
