import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.inventory.findMany({
    include: {
      product: { include: { brand: true, category: true } },
      variant: true,
    },
    orderBy: { quantity: "asc" },
  });

  return NextResponse.json({ items });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, quantity, lowStockThreshold } = await req.json();
  const updated = await prisma.inventory.update({
    where: { id },
    data: {
      quantity: quantity !== undefined ? Math.max(0, Number(quantity)) : undefined,
      lowStockThreshold: lowStockThreshold !== undefined ? Math.max(1, Number(lowStockThreshold)) : undefined,
    },
  });
  return NextResponse.json({ item: updated });
}
