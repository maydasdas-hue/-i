import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Wrench,
  ShieldCheck,
  Truck,
  Award,
  Star,
  Store,
  ShoppingBag,
  Package,
  ThumbsUp,
  MessageCircle,
  Share2,
  Sparkles,
  Plus,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from "@/lib/demo-data";
import { PiggyLogo } from "@/components/PiggyLogo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let brands: Awaited<ReturnType<typeof prisma.brand.findMany>> = [];
  let bestSellersRaw: Awaited<
    ReturnType<
      typeof prisma.product.findMany<{
        include: { brand: true; category: true; attributes: true; variants: true; inventory: true; reviews: true };
      }>
    >
  > = [];
  let newArrivalsRaw: typeof bestSellersRaw = [];
  let reviews: Awaited<
    ReturnType<
      typeof prisma.review.findMany<{
        include: { user: { select: { name: true } }; product: { select: { name: true; slug: true } } };
      }>
    >
  > = [];
  let dbError = false;

  try {
    [categories, brands, bestSellersRaw, newArrivalsRaw, reviews] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({
        where: { isActive: true, isBestSeller: true },
        take: 4,
        include: { brand: true, category: true, attributes: true, variants: true, inventory: true, reviews: true },
      }),
      prisma.product.findMany({
        where: { isActive: true, isNewArrival: true },
        take: 4,
        include: { brand: true, category: true, attributes: true, variants: true, inventory: true, reviews: true },
      }),
      prisma.review.findMany({
        take: 3,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } }, product: { select: { name: true, slug: true } } },
      }),
    ]);
  } catch (err) {
    console.error("HomePage DB connection error:", err);
    dbError = true;
  }

  const mapProduct = (p: typeof bestSellersRaw[number]): ProductCardData => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    images: Array.isArray(p.images) ? (p.images as string[]) : [],
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    totalStock: p.inventory.reduce((s, i) => s + i.quantity, 0),
    avgRating: p.reviews.length
      ? Number((p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length).toFixed(1))
      : 0,
    brand: { name: p.brand.name, slug: p.brand.slug },
    category: { name: p.category.name, slug: p.category.slug },
    variants: p.variants.map((v) => ({ id: v.id, name: v.name })),
    attributes: p.attributes,
  });

  if (dbError) {
    categories = DEMO_CATEGORIES.map((c) => ({ ...c, imageUrl: null, createdAt: new Date() }));
    brands = DEMO_BRANDS.map((b) => ({ ...b, logoUrl: null, description: null, createdAt: new Date() }));
  }

  const bestSellers = dbError
    ? (DEMO_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4) as unknown as ProductCardData[])
    : bestSellersRaw.map(mapProduct);
  const newArrivals = dbError
    ? (DEMO_PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4) as unknown as ProductCardData[])
    : newArrivalsRaw.map(mapProduct);

  return (
    <div className="bg-[#F0F2F5] min-h-screen">
      {dbError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs font-semibold text-amber-800">
          กำลังแสดงข้อมูลสินค้าตัวอย่าง (Demo Mode) — เชื่อมต่อ DATABASE_URL บน Vercel เพื่อบันทึกออเดอร์ลงฐานข้อมูลจริง
        </div>
      )}

      {/* 3-COLUMN FACEBOOK-STYLE LAYOUT */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR (Navigation & Categories) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-18 space-y-3">
          <div className="bg-white rounded-xl shadow-sm p-3 space-y-1">
            <Link
              href="/account"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F0F2F5] transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-black text-sm">
                PP
              </div>
              <div>
                <div className="text-sm font-bold text-[#050505]">PIGGY PONG Club</div>
                <div className="text-[11px] text-[#65676B]">บัญชีสมาชิก &amp; ติดตามออเดอร์</div>
              </div>
            </Link>

            <Link
              href="/shop"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F0F2F5] text-sm font-semibold text-[#050505]"
            >
              <div className="w-9 h-9 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              Marketplace (สินค้าทั้งหมด)
            </Link>

            <Link
              href="/custom-racket"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F0F2F5] text-sm font-semibold text-[#050505]"
            >
              <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              Custom Racket Studio
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F0F2F5] text-sm font-semibold text-[#050505]"
            >
              <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              ตะกร้าสินค้า
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-3 space-y-2">
            <div className="px-2 pt-1 text-xs font-bold text-[#65676B] uppercase tracking-wider">
              หมวดหมู่สินค้า (Categories)
            </div>
            <div className="space-y-0.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#F0F2F5] text-sm font-medium text-[#050505] transition-colors"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#F0F2F5] text-[#1877F2] flex items-center justify-center text-xs font-black">
                    <Package className="w-4 h-4" />
                  </span>
                  <span className="truncate">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER FEED (Stories + Composer + Feed Posts) */}
        <main className="lg:col-span-6 space-y-4">
          {/* FACEBOOK STORIES STRIP */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            <Link
              href="/custom-racket"
              className="relative rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200/80 aspect-[3/4] flex flex-col justify-between group"
            >
              <div className="flex-1 bg-[#E7F3FF] flex items-center justify-center p-3">
                <img
                  src="/images/products/blade-alc.svg"
                  alt="Custom Racket"
                  className="w-full h-24 object-contain group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="relative bg-white p-2 pt-4 text-center">
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#1877F2] text-white border-4 border-white flex items-center justify-center shadow">
                  <Plus className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-[#050505] leading-tight block">
                  ประกอบไม้เอง
                </span>
              </div>
            </Link>

            {[
              { title: "Blades (ไม้)", img: "/images/products/blade-cybershape.svg", href: "/shop?category=blades", tag: "OFF+" },
              { title: "Rubbers (ยาง)", img: "/images/products/rubber-red.svg", href: "/shop?category=rubbers", tag: "SPIN" },
              { title: "3-Star Balls", img: "/images/products/balls.svg", href: "/shop?category=balls", tag: "ITTF" },
              { title: "Court Shoes", img: "/images/products/shoes.svg", href: "/shop?category=shoes", tag: "PRO" },
            ].map((story) => (
              <Link
                key={story.title}
                href={story.href}
                className="relative rounded-xl overflow-hidden bg-slate-900 shadow-sm aspect-[3/4] p-2.5 flex flex-col justify-between group"
              >
                <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#1877F2] ring-offset-2 ring-offset-slate-900 z-10">
                  {story.tag}
                </span>
                <img
                  src={story.img}
                  alt={story.title}
                  className="w-full h-24 object-contain mx-auto group-hover:scale-105 transition-transform"
                />
                <span className="text-[11px] font-bold text-white drop-shadow z-10">
                  {story.title}
                </span>
              </Link>
            ))}
          </div>

          {/* FACEBOOK POST COMPOSER BOX */}
          <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F0F2F5] flex items-center justify-center shrink-0">
                <PiggyLogo size="sm" showText={false} />
              </div>
              <Link
                href="/custom-racket"
                className="flex-1 px-4 py-2.5 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-sm text-[#65676B] font-medium transition-colors"
              >
                คุณกำลังมองหาไม้ปิงปองสไตล์ไหนวันนี้? กดเพื่อจัดเซ็ตไม้เลย...
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs font-bold text-[#65676B]">
              <Link
                href="/custom-racket"
                className="py-2 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5 text-rose-600"
              >
                <Wrench className="w-4 h-4" /> ประกอบไม้ Custom
              </Link>
              <Link
                href="/shop?category=blades"
                className="py-2 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5 text-[#1877F2]"
              >
                <Store className="w-4 h-4" /> เลือกแผ่นไม้
              </Link>
              <Link
                href="/shop?category=rubbers"
                className="py-2 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5 text-emerald-600"
              >
                <Sparkles className="w-4 h-4" /> เลือกยางปิงปอง
              </Link>
            </div>
          </div>

          {/* FEED POST 1: HERO / FEATURED POST */}
          <article className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-black text-sm">
                  PP
                </div>
                <div>
                  <div className="text-sm font-bold text-[#050505] flex items-center gap-1.5">
                    PIGGY PONG Official
                    <span className="w-3.5 h-3.5 rounded-full bg-[#1877F2] text-white text-[9px] flex items-center justify-center">✓</span>
                  </div>
                  <div className="text-xs text-[#65676B]">Sponsored · Pro Table Tennis Studio</div>
                </div>
              </div>
              <Link
                href="/custom-racket"
                className="px-3.5 py-1.5 rounded-lg bg-[#E7F3FF] text-[#1877F2] text-xs font-bold hover:bg-[#1877F2] hover:text-white transition-colors"
              >
                Build Now
              </Link>
            </div>

            <div className="px-4 pb-3 space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-[#050505]">
                FIND YOUR GAME. BUILD YOUR RACKET.
              </h1>
              <p className="text-sm text-[#65676B]">
                ประกอบไม้ปิงปองระดับโปรด้วยตัวเอง 5 ขั้นตอน พร้อมระบบ Compatibility Check วิเคราะห์ Speed / Spin / Control และบริการตัด-ติดยางฟรี!
              </p>
            </div>

            <div className="bg-slate-900 p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#1877F2] text-white text-[10px] font-bold uppercase">
                  World Champion Setup
                </span>
                <h2 className="text-xl font-black text-white">Viscaria ALC + Tenergy 05</h2>
                <p className="text-xs text-slate-300">
                  Speed 93 · Spin 96 · Control 78 พร้อมกาวน้ำ ITTF และเทปกันขอบ
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/shop"
                    className="px-4 py-2 rounded-lg bg-white text-[#050505] text-xs font-bold hover:bg-slate-100"
                  >
                    Shop Now
                  </Link>
                  <Link
                    href="/custom-racket"
                    className="px-4 py-2 rounded-lg bg-[#1877F2] text-white text-xs font-bold hover:bg-[#166FE5]"
                  >
                    Build Your Racket
                  </Link>
                </div>
              </div>
              <img
                src="/images/products/blade-alc.svg"
                alt="Pro Table Tennis Blade"
                className="w-full h-40 object-contain"
              />
            </div>

            <div className="px-4 py-2.5 border-t border-slate-100 grid grid-cols-3 text-xs font-bold text-[#65676B]">
              <Link href="/shop" className="py-1.5 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5">
                <ThumbsUp className="w-4 h-4" /> ถูกใจ (2.4K)
              </Link>
              <Link href="/custom-racket" className="py-1.5 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5">
                <MessageCircle className="w-4 h-4" /> จัดเซ็ตเลย
              </Link>
              <Link href="/shop" className="py-1.5 rounded-lg hover:bg-[#F0F2F5] flex items-center justify-center gap-1.5">
                <Share2 className="w-4 h-4" /> ดูสินค้า
              </Link>
            </div>
          </article>

          {/* FEED POST 2: BEST SELLERS */}
          <section className="bg-white rounded-xl shadow-sm p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-[#050505]">สินค้าขายดีบน Marketplace (Best Sellers)</h2>
                <p className="text-xs text-[#65676B]">อุปกรณ์ยอดนิยมที่นักกีฬาเลือกใช้มากที่สุด</p>
              </div>
              <Link href="/shop?sort=bestseller" className="text-xs font-bold text-[#1877F2] hover:underline inline-flex items-center gap-1">
                ดูทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* FEED POST 3: NEW ARRIVALS */}
          <section className="bg-white rounded-xl shadow-sm p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-[#050505]">สินค้ามาใหม่ล่าสุด (New Arrivals)</h2>
                <p className="text-xs text-[#65676B]">อัปเดตรุ่นใหม่ล่าสุดจาก Butterfly, Stiga, Victas</p>
              </div>
              <Link href="/shop?sort=newest" className="text-xs font-bold text-[#1877F2] hover:underline inline-flex items-center gap-1">
                ดูทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* FEED POST 4: CUSTOMER REVIEWS */}
          {reviews.length > 0 && (
            <section className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-xl shadow-sm p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-[#E7F3FF] text-[#1877F2] font-bold text-xs flex items-center justify-center">
                        {r.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#050505]">{r.user.name}</div>
                        <div className="text-[11px] text-[#65676B]">
                          รีวิวสินค้า{" "}
                          <Link href={`/product/${r.product.slug}`} className="text-[#1877F2] font-semibold hover:underline">
                            {r.product.name}
                          </Link>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#050505] leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                </div>
              ))}
            </section>
          )}
        </main>

        {/* RIGHT SIDEBAR (Promo & Official Brands) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-18 space-y-4">
          {/* Sponsored / Promo Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
            <div className="text-xs font-bold text-[#65676B] uppercase tracking-wider">Sponsored · โปรโมชัน</div>
            <Link href="/shop" className="block group space-y-2">
              <div className="rounded-xl bg-[#E7F3FF] p-4 flex items-center gap-3">
                <img src="/images/products/complete-racket.svg" alt="Promo" className="w-16 h-16 object-contain" />
                <div>
                  <div className="text-sm font-black text-[#050505] group-hover:text-[#1877F2]">
                    โค้ดลด 10%: PIGGY10
                  </div>
                  <div className="text-xs text-[#65676B]">
                    เมื่อสั่งซื้อครบ ฿1,000 พร้อมบริการประกอบไม้ฟรี
                  </div>
                </div>
              </div>
            </Link>
            <div className="grid grid-cols-1 gap-2 pt-1 text-xs text-[#65676B]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1877F2]" /> สินค้าลิขสิทธิ์แท้ 100%
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600" /> จัดส่งด่วนพร้อมเลขพัสดุ
              </div>
            </div>
          </div>

          {/* Contacts-style Official Brands List */}
          <div id="brands" className="bg-white rounded-xl shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#65676B] uppercase tracking-wider">
                Official Brands
              </span>
              <Award className="w-4 h-4 text-[#1877F2]" />
            </div>
            <div className="space-y-1">
              {brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/shop?brand=${b.slug}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F0F2F5] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="relative w-8 h-8 rounded-full bg-[#F0F2F5] text-[#050505] font-black text-xs flex items-center justify-center">
                      {b.name.slice(0, 2).toUpperCase()}
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <span className="text-sm font-semibold text-[#050505]">{b.name}</span>
                  </div>
                  <span className="text-[11px] text-[#65676B]">{b.country}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
