import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const customers = await prisma.user.findMany({
    where: { role: { name: "CUSTOMER" } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: {
        select: { id: true, orderNumber: true, totalAmount: true, status: true, createdAt: true },
      },
    },
  });

  return NextResponse.json({
    customers: customers.map((c) => ({
      ...c,
      orderCount: c.orders.length,
      totalSpent: c.orders.reduce((s, o) => s + Number(o.totalAmount), 0),
    })),
  });
}
