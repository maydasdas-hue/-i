import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const methods = await prisma.shippingMethod.findMany({
    where: { isActive: true },
    orderBy: { baseCost: "asc" },
  });
  return NextResponse.json({
    methods: methods.map((m) => ({ ...m, baseCost: Number(m.baseCost) })),
  });
}
