import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { DEMO_BRANDS } from "@/lib/demo-data";

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ brands: DEMO_BRANDS, demoMode: true });
    }
    const brands = await prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ brands });
  } catch {
    return NextResponse.json({ brands: DEMO_BRANDS, demoMode: true });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { name, country, description } = await req.json();
    const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const brand = await prisma.brand.create({ data: { name, slug, country, description } });
    return NextResponse.json({ brand }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "ไม่สามารถสร้างแบรนด์ได้" }, { status: 400 });
  }
}
