import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [orders, customersCount, inventoryItems, orderItems] = await Promise.all([
    prisma.order.findMany({
      where: { status: { not: "CANCELLED" } },
      select: { id: true, totalAmount: true, status: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
    prisma.inventory.findMany({
      include: { product: true, variant: true },
    }),
    prisma.orderItem.findMany({
      where: { productId: { not: null } },
      include: { product: { include: { brand: true, category: true } } },
    }),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const totalStock = inventoryItems.reduce((sum, i) => sum + i.quantity, 0);
  const lowStockItems = inventoryItems
    .filter((i) => i.quantity <= i.lowStockThreshold)
    .map((i) => ({
      id: i.id,
      productName: i.product.name,
      variantName: i.variant?.name || "Standard",
      quantity: i.quantity,
      threshold: i.lowStockThreshold,
    }));

  // Group sales by day (last 7 entries or dates)
  const dailyMap = new Map<string, number>();
  for (const o of orders) {
    const day = o.createdAt.toISOString().slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) || 0) + Number(o.totalAmount));
  }
  const salesChart = Array.from(dailyMap.entries()).map(([date, revenue]) => ({ date, revenue }));

  // Top selling products
  const topMap = new Map<string, { name: string; brand: string; category: string; qty: number; revenue: number }>();
  for (const it of orderItems) {
    if (!it.product) continue;
    const prev = topMap.get(it.product.id) || {
      name: it.product.name,
      brand: it.product.brand.name,
      category: it.product.category.name,
      qty: 0,
      revenue: 0,
    };
    prev.qty += it.quantity;
    prev.revenue += Number(it.totalPrice);
    topMap.set(it.product.id, prev);
  }
  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return NextResponse.json({
    summary: {
      totalRevenue,
      orderCount: orders.length,
      customersCount,
      totalStock,
      lowStockCount: lowStockItems.length,
    },
    lowStockItems,
    salesChart,
    topProducts,
  });
}
