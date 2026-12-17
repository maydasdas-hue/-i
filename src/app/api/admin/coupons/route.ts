import { NextResponse } from "next/server";
import { CouponType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({
    coupons: coupons.map((c) => ({
      ...c,
      value: Number(c.value),
      minOrderAmount: Number(c.minOrderAmount),
    })),
  });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const coupon = await prisma.coupon.create({
      data: {
        code: String(body.code).trim().toUpperCase(),
        description: body.description || "",
        type: body.type as CouponType,
        value: Number(body.value || 0),
        minOrderAmount: Number(body.minOrderAmount || 0),
        maxUses: body.maxUses ? Number(body.maxUses) : null,
        isActive: true,
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "ไม่สามารถสร้างคูปองได้ (รหัสอาจซ้ำ)" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
