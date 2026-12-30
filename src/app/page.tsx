import React from "react";
import Link from "next/link";
import { ArrowRight, Wrench, ShieldCheck, Truck, Award, Star, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { MinimalPigIcon } from "@/components/PiggyLogo";
import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let brands: Awaited<ReturnType<typeof prisma.brand.findMany>> = [];
  let bestSellersRaw: Awaited<ReturnType<typeof prisma.product.findMany<{ include: { brand: true; category: true; attributes: true; variants: true; inventory: true; reviews: true } }>>> = [];
  let newArrivalsRaw: typeof bestSellersRaw = [];
  let reviews: Awaited<ReturnType<typeof prisma.review.findMany<{ include: { user: { select: { name: true } }; product: { select: { name: true; slug: true } } } }>>> = [];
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
    <div className="bg-transparent">
      {dbError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-center text-xs font-semibold text-amber-800">
          ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้ — กรุณาตรวจสอบค่า DATABASE_URL ใน Environment Variables ของ Vercel และรัน prisma db push / db:seed
        </div>
      )}
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-transparent via-pink-50/35 to-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider shadow-sm">
              <MinimalPigIcon className="w-4 h-4 text-pink-500" /> ARNON SHOP · Minimalist Edition
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.08]">
              FIND YOUR GAME.
              <br />
              <span className="bg-gradient-to-r from-slate-900 via-pink-600 to-rose-400 bg-clip-text text-transparent">
                BUILD YOUR RACKET.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              ร้านจำหน่ายไม้ปิงปอง ยางปิงปอง และอุปกรณ์แข่งขันลิขสิทธิ์แท้ พร้อมระบบ{" "}
              <strong className="text-slate-900">Custom Racket Builder</strong> ที่วิเคราะห์ความเข้ากันได้และคำนวณราคาแบบ Real-time
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/shop"
                className="px-7 py-3.5 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-all inline-flex items-center gap-2 shadow-sm"
              >
                Shop Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/custom-racket"
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-bold hover:from-pink-600 hover:to-rose-600 transition-all inline-flex items-center gap-2 shadow-lg shadow-pink-500/20"
              >
                <Wrench className="w-4 h-4" /> Build Your Racket
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg">
              <div>
                <div className="text-xl font-black text-slate-900">100%</div>
                <div className="text-xs text-slate-500">ITTF Genuine Gear</div>
              </div>
              <div>
                <div className="text-xl font-black text-slate-900">FREE</div>
                <div className="text-xs text-slate-500">Cutting &amp; Assembly</div>
              </div>
              <div>
                <div className="text-xl font-black text-slate-900">8+</div>
                <div className="text-xs text-slate-500">Pro Global Brands</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-pink-950 rounded-3xl p-8 sm:p-10 overflow-hidden shadow-2xl">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-pink-500/25 rounded-full blur-3xl" />
              <MinimalPigIcon className="w-24 h-24 text-pink-300/10 absolute -bottom-4 -left-4 pointer-events-none" />
              <div className="grid grid-cols-2 gap-6 items-center relative z-10">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-pink-300">
                    <Sparkles className="w-3.5 h-3.5" /> Featured Setup
                  </span>
                  <h3 className="text-2xl font-extrabold text-white leading-tight">
                    Viscaria ALC + Tenergy 05
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    คอมโบระดับแชมป์โลก Speed 93 · Spin 96 · Control 78 พร้อมบริการตัด-ติดยางฟรี
                  </p>
                  <Link
                    href="/custom-racket"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 px-4 py-2.5 rounded-full transition-all shadow-sm"
                  >
                    จัดเซ็ตนี้เลย <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <img
                    src="/images/products/blade-alc.svg"
                    alt="Pro Carbon Table Tennis Racket"
                    className="w-full h-48 object-contain drop-shadow-xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-b border-slate-100 bg-white/80 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">รับประกันของแท้ 100%</div>
              <div className="text-xs text-slate-500">นำเข้าถูกต้องจากตัวแทนแบรนด์ชั้นนำ</div>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">บริการประกอบไม้มาตรฐานโปร</div>
              <div className="text-xs text-slate-500">ใช้กาวน้ำ ITTF ตัดขอบเรียบเนียน</div>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">จัดส่งรวดเร็วทั่วประเทศ</div>
              <div className="text-xs text-slate-500">แพ็กกันกระแทกอย่างดีพร้อม Tracking</div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Categories</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">เลือกซื้อตามหมวดหมู่</h2>
          </div>
          <Link href="/shop" className="text-sm font-bold text-slate-900 hover:text-rose-600 inline-flex items-center gap-1">
            ดูทั้งหมด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group p-5 rounded-2xl border border-slate-200 bg-white hover:border-rose-500 hover:shadow-md transition-all"
            >
              <div className="text-sm font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                {cat.name}
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Top Picks</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">สินค้าขายดี (Best Sellers)</h2>
          </div>
          <Link href="/shop?sort=bestseller" className="text-sm font-bold text-slate-900 hover:text-rose-600 inline-flex items-center gap-1">
            ดูเพิ่มเติม <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-pink-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <MinimalPigIcon className="w-36 h-36 text-pink-300/10 absolute -right-6 -bottom-6 pointer-events-none" />
          <div className="space-y-3 max-w-xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold uppercase tracking-wider">
              <MinimalPigIcon className="w-3.5 h-3.5" /> Custom Racket Studio
            </span>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              ไม่แน่ใจว่าไม้กับยางเข้ากันไหม?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              ลองใช้ระบบประกอบไม้ 5 ขั้นตอนของเรา พร้อมระบบ Compatibility Check ที่วิเคราะห์ Speed / Spin / Control ให้แบบ Real-time
            </p>
          </div>
          <Link
            href="/custom-racket"
            className="shrink-0 px-8 py-4 rounded-full bg-white text-slate-900 font-extrabold text-sm hover:bg-pink-50 transition-colors relative z-10 inline-flex items-center gap-2 shadow-lg"
          >
            <Wrench className="w-4 h-4 text-pink-500" /> เริ่มประกอบไม้ของคุณ
          </Link>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Just Dropped</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">สินค้ามาใหม่ (New Arrivals)</h2>
          </div>
          <Link href="/shop?sort=newest" className="text-sm font-bold text-slate-900 hover:text-rose-600 inline-flex items-center gap-1">
            ดูทั้งหมด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* FEATURED BRANDS */}
      <section id="brands" className="bg-slate-50 border-y border-slate-200/80 py-14 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Official Partners</span>
            <h2 className="text-2xl font-black text-slate-900 mt-1">แบรนด์ชั้นนำระดับโลก</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {brands.map((b) => (
              <Link
                key={b.id}
                href={`/shop?brand=${b.slug}`}
                className="bg-white border border-slate-200 rounded-xl py-4 px-3 text-center hover:border-slate-900 hover:shadow-sm transition-all"
              >
                <div className="font-black text-slate-900 text-sm">{b.name}</div>
                <div className="text-[10px] text-slate-400 uppercase mt-0.5">{b.country}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Testimonials</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">เสียงตอบรับจากนักกีฬา</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div key={r.id} className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-rose-600" /> {r.user.name}
                  </span>
                  <Link href={`/product/${r.product.slug}`} className="text-slate-500 hover:text-rose-600">
                    {r.product.name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
