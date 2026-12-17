import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEMO_SHIPPING_METHODS } from "@/lib/demo-data";

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ methods: DEMO_SHIPPING_METHODS, demoMode: true });
    }
    const methods = await prisma.shippingMethod.findMany({
      where: { isActive: true },
      orderBy: { baseCost: "asc" },
    });
    return NextResponse.json({
      methods: methods.map((m) => ({ ...m, baseCost: Number(m.baseCost) })),
    });
  } catch {
    return NextResponse.json({ methods: DEMO_SHIPPING_METHODS, demoMode: true });
  }
}
