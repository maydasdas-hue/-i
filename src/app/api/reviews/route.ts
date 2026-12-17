import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อนเขียนรีวิว" }, { status: 401 });

  try {
    const { productId, rating, comment } = await req.json();
    const numRating = Math.min(5, Math.max(1, Number(rating || 5)));
    if (!productId || !comment?.trim()) {
      return NextResponse.json({ error: "กรุณากรอกความคิดเห็น" }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: numRating,
        comment: String(comment).trim(),
      },
      include: { user: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "ไม่สามารถบันทึกรีวิวได้" }, { status: 500 });
  }
}
