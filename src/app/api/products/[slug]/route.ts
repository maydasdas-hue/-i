import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { DEMO_PRODUCTS } from "@/lib/demo-data";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const fallback = () => {
    const found = DEMO_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
    if (!found) return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
    const related = DEMO_PRODUCTS.filter((p) => p.category.id === found.category.id && p.id !== found.id).slice(0, 4);
    return NextResponse.json({ product: { ...found, reviews: [] }, related, demoMode: true });
  };

  try {
    if (!process.env.DATABASE_URL) return fallback();
    const product = await prisma.product.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      include: {
        category: true,
        brand: true,
        attributes: true,
        variants: { include: { inventory: true } },
        inventory: true,
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 4,
      include: { brand: true, category: true, inventory: true },
    });

    return NextResponse.json({
      product: {
        ...product,
        images: Array.isArray(product.images) ? (product.images as string[]) : [],
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
        totalStock: product.inventory.reduce((s, i) => s + i.quantity, 0),
        variants: product.variants.map((v) => ({
          ...v,
          priceDelta: Number(v.priceDelta),
          stock: v.inventory?.quantity ?? 0,
        })),
      },
      related: related.map((r) => ({
        ...r,
        images: Array.isArray(r.images) ? (r.images as string[]) : [],
        price: Number(r.price),
        compareAtPrice: r.compareAtPrice ? Number(r.compareAtPrice) : null,
        totalStock: r.inventory.reduce((s, i) => s + i.quantity, 0),
      })),
    });
  } catch (err) {
    console.error("GET /api/products/[slug] error:", err);
    return fallback();
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { slug } = await context.params;
    const body = await req.json();

    const target = await prisma.product.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
    });
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updated = await prisma.product.update({
      where: { id: target.id },
      data: {
        name: body.name ?? target.name,
        description: body.description ?? target.description,
        price: body.price !== undefined ? Number(body.price) : target.price,
        compareAtPrice:
          body.compareAtPrice !== undefined
            ? body.compareAtPrice
              ? Number(body.compareAtPrice)
              : null
            : target.compareAtPrice,
        isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : target.isBestSeller,
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : target.isNewArrival,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : target.isActive,
        categoryId: body.categoryId ?? target.categoryId,
        brandId: body.brandId ?? target.brandId,
      },
    });

    if (body.stock !== undefined) {
      const inv = await prisma.inventory.findFirst({ where: { productId: target.id } });
      if (inv) {
        await prisma.inventory.update({
          where: { id: inv.id },
          data: { quantity: Number(body.stock) },
        });
      }
    }

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/products/[slug] error:", err);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตสินค้าได้" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { slug } = await context.params;
    const target = await prisma.product.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
    });
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.product.delete({ where: { id: target.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/products/[slug] error:", err);
    return NextResponse.json({ error: "ไม่สามารถลบสินค้าได้" }, { status: 500 });
  }
}
