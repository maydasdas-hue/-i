import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ addresses });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    if (!body.fullName || !body.phone || !body.line1 || !body.province || !body.postalCode) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลที่อยู่ให้ครบถ้วน" }, { status: 400 });
    }

    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: body.label || "Home",
        fullName: body.fullName,
        phone: body.phone,
        line1: body.line1,
        district: body.district || null,
        province: body.province,
        postalCode: body.postalCode,
        isDefault: Boolean(body.isDefault),
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "ไม่สามารถบันทึกที่อยู่ได้" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await prisma.address.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}
