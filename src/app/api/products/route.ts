import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { DEMO_PRODUCTS } from "@/lib/demo-data";

function filterDemoProducts(sp: URLSearchParams) {
  const q = sp.get("q")?.trim().toLowerCase();
  const category = sp.get("category")?.trim();
  const brand = sp.get("brand")?.trim();
  const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
  const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
  const bestSeller = sp.get("bestSeller") === "true";
  const newArrival = sp.get("newArrival") === "true";
  const bladeSpeedClass = sp.get("bladeSpeedClass")?.trim();
  const plyCount = sp.get("plyCount") ? Number(sp.get("plyCount")) : undefined;
  const bladeComposition = sp.get("bladeComposition")?.trim();
  const handleType = sp.get("handleType")?.trim();
  const playStyle = sp.get("playStyle")?.trim();
  const rubberType = sp.get("rubberType")?.trim();
  const spongeHardness = sp.get("spongeHardness")?.trim();
  const sort = sp.get("sort") || "newest";

  const list = DEMO_PRODUCTS.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q) && !p.brand.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
    if (category && p.category.slug !== category) return false;
    if (brand && p.brand.slug !== brand) return false;
    if (minPrice !== undefined && !Number.isNaN(minPrice) && p.price < minPrice) return false;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice) && p.price > maxPrice) return false;
    if (bestSeller && !p.isBestSeller) return false;
    if (newArrival && !p.isNewArrival) return false;
    const a = p.attributes as Record<string, unknown> | null;
    if (bladeSpeedClass && a?.bladeSpeedClass !== bladeSpeedClass) return false;
    if (plyCount && !Number.isNaN(plyCount) && a?.plyCount !== plyCount) return false;
    if (bladeComposition && a?.bladeComposition !== bladeComposition) return false;
    if (playStyle && a?.playStyle !== playStyle) return false;
    if (rubberType && a?.rubberType !== rubberType) return false;
    if (spongeHardness && a?.spongeHardness !== spongeHardness) return false;
    if (handleType && !p.variants.some((v) => "handleType" in v && v.handleType === handleType)) return false;
    return true;
  });

  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "bestseller") list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));

  return list;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ products: filterDemoProducts(sp), demoMode: true });
    }
    const q = sp.get("q")?.trim();
    const category = sp.get("category")?.trim();
    const brand = sp.get("brand")?.trim();
    const minPrice = sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined;
    const maxPrice = sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined;
    const bestSeller = sp.get("bestSeller") === "true";
    const newArrival = sp.get("newArrival") === "true";

    // Blade filters
    const bladeSpeedClass = sp.get("bladeSpeedClass")?.trim();
    const plyCount = sp.get("plyCount") ? Number(sp.get("plyCount")) : undefined;
    const bladeComposition = sp.get("bladeComposition")?.trim();
    const handleType = sp.get("handleType")?.trim();

    // Rubber filters
    const playStyle = sp.get("playStyle")?.trim();
    const rubberType = sp.get("rubberType")?.trim();
    const spongeHardness = sp.get("spongeHardness")?.trim();
    const color = sp.get("color")?.trim();

    const sort = sp.get("sort") || "newest";
    const includeInactive = sp.get("includeInactive") === "true";

    const where: Prisma.ProductWhereInput = {};
    if (!includeInactive) {
      where.isActive = true;
    }

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { sku: { contains: q } },
        { brand: { name: { contains: q } } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }
    if (brand) {
      where.brand = { slug: brand };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {
        ...(minPrice !== undefined && !Number.isNaN(minPrice) ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined && !Number.isNaN(maxPrice) ? { lte: maxPrice } : {}),
      };
    }
    if (bestSeller) where.isBestSeller = true;
    if (newArrival) where.isNewArrival = true;

    const attrWhere: Prisma.ProductAttributeWhereInput = {};
    if (bladeSpeedClass) attrWhere.bladeSpeedClass = bladeSpeedClass;
    if (plyCount && !Number.isNaN(plyCount)) attrWhere.plyCount = plyCount;
    if (bladeComposition) attrWhere.bladeComposition = bladeComposition;
    if (playStyle) attrWhere.playStyle = playStyle;
    if (rubberType) attrWhere.rubberType = rubberType;
    if (spongeHardness) attrWhere.spongeHardness = spongeHardness;

    if (Object.keys(attrWhere).length > 0) {
      where.attributes = attrWhere;
    }

    if (handleType || color) {
      where.variants = {
        some: {
          ...(handleType ? { handleType } : {}),
          ...(color ? { color } : {}),
        },
      };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    else if (sort === "price-desc") orderBy = { price: "desc" };
    else if (sort === "bestseller") orderBy = { isBestSeller: "desc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
        brand: true,
        attributes: true,
        variants: {
          include: { inventory: true },
        },
        inventory: true,
        reviews: { select: { rating: true } },
      },
    });

    const formatted = products.map((p) => {
      const totalStock = p.inventory.reduce((acc, inv) => acc + inv.quantity, 0);
      const avgRating =
        p.reviews.length > 0
          ? Number((p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length).toFixed(1))
          : 0;
      return {
        ...p,
        images: Array.isArray(p.images) ? (p.images as string[]) : [],
        price: Number(p.price),
        compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
        totalStock,
        avgRating,
        reviewCount: p.reviews.length,
        variants: p.variants.map((v) => ({
          ...v,
          priceDelta: Number(v.priceDelta),
          stock: v.inventory?.quantity ?? 0,
        })),
      };
    });

    return NextResponse.json({ products: formatted });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ products: filterDemoProducts(sp), demoMode: true });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      name,
      sku,
      description,
      price,
      compareAtPrice,
      categoryId,
      brandId,
      images,
      isBestSeller,
      isNewArrival,
      attributes,
      variants,
    } = body;

    if (!name || !sku || !price || !categoryId || !brandId) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลสินค้าที่จำเป็นให้ครบถ้วน" }, { status: 400 });
    }

    const slug =
      String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        description: description || "",
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        categoryId,
        brandId,
        images: Array.isArray(images) && images.length > 0 ? images : ["/images/products/blade-alc.svg"],
        isBestSeller: Boolean(isBestSeller),
        isNewArrival: Boolean(isNewArrival),
        attributes: attributes ? { create: attributes } : undefined,
      },
    });

    const variantList = Array.isArray(variants) && variants.length > 0
      ? variants
      : [{ name: "Standard", sku: `${sku}-STD`, priceDelta: 0, quantity: Number(body.stock ?? 10) }];

    for (const v of variantList) {
      const createdVar = await prisma.productVariant.create({
        data: {
          productId: product.id,
          name: v.name || "Standard",
          sku: v.sku || `${sku}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          priceDelta: Number(v.priceDelta || 0),
          handleType: v.handleType || null,
          color: v.color || null,
          thickness: v.thickness || null,
        },
      });
      await prisma.inventory.create({
        data: {
          productId: product.id,
          variantId: createdVar.id,
          quantity: Number(v.quantity ?? 10),
          lowStockThreshold: 5,
        },
      });
    }

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "ไม่สามารถสร้างสินค้าได้ (SKU อาจซ้ำ)" }, { status: 500 });
  }
}
