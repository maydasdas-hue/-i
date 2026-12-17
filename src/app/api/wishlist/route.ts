import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] });

  const items = await prisma.wishlist.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: { brand: true, category: true, inventory: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    items: items.map((w) => ({
      ...w,
      product: {
        ...w.product,
        images: Array.isArray(w.product.images) ? (w.product.images as string[]) : [],
        price: Number(w.product.price),
        compareAtPrice: w.product.compareAtPrice ? Number(w.product.compareAtPrice) : null,
        totalStock: w.product.inventory.reduce((s, i) => s + i.quantity, 0),
      },
    })),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });

  const { productId } = await req.json();
  if (!productId) return NextResponse.json({ error: "Missing productId" }, { status: 400 });

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }

  await prisma.wishlist.create({
    data: { userId: user.id, productId },
  });
  return NextResponse.json({ saved: true });
}
