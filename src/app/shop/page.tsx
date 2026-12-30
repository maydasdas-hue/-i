"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, RotateCcw, PackageX, ChevronDown, ChevronUp, X } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { PiggyMascotLoader } from "@/components/PiggyLogo";

interface Category {
  id: string;
  name: string;
  slug: string;
}
interface Brand {
  id: string;
  name: string;
  slug: string;
}

const CATEGORY_THAI: Record<string, string> = {
  "complete-rackets": "ไม้สำเร็จรูป",
  blades: "แผ่นไม้ประกอบ",
  rubbers: "ยางปิงปอง",
  balls: "ลูกปิงปอง",
  shoes: "รองเท้า",
  tables: "โต๊ะปิงปอง",
  accessories: "อุปกรณ์เสริม",
  clothing: "เสื้อผ้า",
};

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Filters state
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [maxPrice, setMaxPrice] = useState("");

  // Blade & Rubber advanced filters
  const [bladeSpeedClass, setBladeSpeedClass] = useState("");
  const [plyCount, setPlyCount] = useState("");
  const [bladeComposition, setBladeComposition] = useState("");
  const [handleType, setHandleType] = useState("");
  const [playStyle, setPlayStyle] = useState("");
  const [rubberType, setRubberType] = useState("");
  const [spongeHardness, setSpongeHardness] = useState("");

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setBrand(searchParams.get("brand") || "");
    setSort(searchParams.get("sort") || "newest");
  }, [searchParams]);

  useEffect(() => {
    Promise.all([fetch("/api/categories"), fetch("/api/brands")])
      .then(async ([cRes, bRes]) => {
        if (cRes.ok) {
          const cd = await cRes.json();
          setCategories(cd.categories || []);
        }
        if (bRes.ok) {
          const bd = await bRes.json();
          setBrands(bd.brands || []);
        }
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category) params.set("category", category);
      if (brand) params.set("brand", brand);
      if (sort) params.set("sort", sort);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (bladeSpeedClass) params.set("bladeSpeedClass", bladeSpeedClass);
      if (plyCount) params.set("plyCount", plyCount);
      if (bladeComposition) params.set("bladeComposition", bladeComposition);
      if (handleType) params.set("handleType", handleType);
      if (playStyle) params.set("playStyle", playStyle);
      if (rubberType) params.set("rubberType", rubberType);
      if (spongeHardness) params.set("spongeHardness", spongeHardness);

      const res = await fetch(`/api/products?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("ไม่สามารถโหลดข้อมูลสินค้าได้");
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }, [
    q,
    category,
    brand,
    sort,
    maxPrice,
    bladeSpeedClass,
    plyCount,
    bladeComposition,
    handleType,
    playStyle,
    rubberType,
    spongeHardness,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setBrand("");
    setSort("newest");
    setMaxPrice("");
    setBladeSpeedClass("");
    setPlyCount("");
    setBladeComposition("");
    setHandleType("");
    setPlayStyle("");
    setRubberType("");
    setSpongeHardness("");
  };

  const hasActiveFilters =
    Boolean(q || category || brand || maxPrice || bladeSpeedClass || plyCount || bladeComposition || handleType || playStyle || rubberType || spongeHardness);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header + Search */}
      <div className="bg-white/95 backdrop-blur-sm border border-pink-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-pink-500">ARNON SHOP Catalog</span>
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 mt-0.5">
              เลือกซื้ออุปกรณ์ปิงปอง
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              คลิกเลือกหมวดหมู่ด้านล่าง หรือพิมพ์ค้นหาชื่อรุ่นที่ต้องการได้ทันที
            </p>
          </div>
          <div className="text-sm font-bold text-zinc-700 bg-pink-50 px-4 py-2 rounded-full border border-pink-100 self-start md:self-center">
            พบสินค้า <span className="text-pink-600">{products.length}</span> รายการ
          </div>
        </div>

        {/* Simple Search + Sort + Filter Toggle Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า, แบรนด์ (เช่น Viscaria, Tenergy)..."
              className="w-full pl-11 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-pink-400 focus:bg-white transition-all"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50 font-medium focus:outline-none focus:border-pink-400"
            >
              <option value="">แบรนด์: ทั้งหมด</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50 font-medium focus:outline-none focus:border-pink-400"
            >
              <option value="newest">มาใหม่ล่าสุด</option>
              <option value="bestseller">ขายดีที่สุด</option>
              <option value="price-asc">ราคา: ถูก → แพง</option>
              <option value="price-desc">ราคา: แพง → ถูก</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                showAdvanced
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-700 border-zinc-200 hover:border-pink-300"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              สเปคละเอียด
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={() => setCategory("")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              category === ""
                ? "bg-zinc-900 text-white shadow-sm"
                : "bg-zinc-100 text-zinc-700 hover:bg-pink-50 hover:text-pink-600"
            }`}
          >
            ทั้งหมด (All)
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                category === c.slug
                  ? "bg-pink-500 text-white shadow-sm"
                  : "bg-zinc-100 text-zinc-700 hover:bg-pink-50 hover:text-pink-600"
              }`}
            >
              {CATEGORY_THAI[c.slug] || c.name}
            </button>
          ))}
        </div>

        {/* Collapsible Advanced Specs Panel */}
        {showAdvanced && (
          <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">งบ: ไม่จำกัด</option>
              <option value="1500">ไม่เกิน ฿1,500</option>
              <option value="3000">ไม่เกิน ฿3,000</option>
              <option value="5000">ไม่เกิน ฿5,000</option>
              <option value="8000">ไม่เกิน ฿8,000</option>
            </select>

            <select
              value={bladeSpeedClass}
              onChange={(e) => setBladeSpeedClass(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">ความเร็วไม้</option>
              {["OFF+", "OFF", "ALL+", "ALL", "ALL-"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={bladeComposition}
              onChange={(e) => setBladeComposition(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">วัสดุไม้</option>
              {["Wood", "Carbon", "ALC", "ZLC"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={plyCount}
              onChange={(e) => setPlyCount(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">จำนวนชั้นไม้</option>
              <option value="5">5 ชั้น</option>
              <option value="7">7 ชั้น</option>
            </select>

            <select
              value={handleType}
              onChange={(e) => setHandleType(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">ทรงด้ามจับ</option>
              <option value="FL">FL (หางปลา)</option>
              <option value="ST">ST (ด้ามตรง)</option>
              <option value="AN">AN (Anatomic)</option>
            </select>

            <select
              value={playStyle}
              onChange={(e) => setPlayStyle(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">สไตล์ยาง</option>
              <option value="Offensive">บุก (Offensive)</option>
              <option value="Allround">สมดุล (Allround)</option>
              <option value="Defensive">รับ (Defensive)</option>
            </select>

            <select
              value={rubberType}
              onChange={(e) => setRubberType(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">หน้ายาง</option>
              <option value="Inverted">ยางเรียบ</option>
              <option value="Short Pips">เม็ดสั้น</option>
              <option value="Long Pips">เม็ดยาว</option>
              <option value="Anti">แอนตี้สปิน</option>
            </select>

            <select
              value={spongeHardness}
              onChange={(e) => setSpongeHardness(e.target.value)}
              className="px-3 py-2 text-xs border border-zinc-200 rounded-xl bg-white"
            >
              <option value="">ความแข็งฟองน้ำ</option>
              <option value="Soft">Soft</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Extra Hard">Extra Hard</option>
            </select>
          </div>
        )}

        {/* Active Filter Reset Chip */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
            >
              <X className="w-3.5 h-3.5" /> ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <PiggyMascotLoader text="กำลังโหลดรายการสินค้า..." />
      ) : error ? (
        <div className="p-8 rounded-2xl border border-rose-200 bg-white text-center space-y-3">
          <p className="text-sm font-bold text-rose-700">{error}</p>
          <button
            onClick={fetchProducts}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-white/95 border border-dashed border-pink-200 rounded-3xl">
          <PackageX className="w-10 h-10 text-zinc-400 mx-auto" />
          <h3 className="text-base font-bold text-zinc-900">ไม่พบสินค้าที่ตรงกับคำค้นหา</h3>
          <p className="text-xs text-zinc-500">ลองกดล้างตัวกรองเพื่อดูสินค้าทั้งหมดในร้าน</p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> แสดงสินค้าทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<PiggyMascotLoader />}>
      <ShopContent />
    </Suspense>
  );
}
