"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, RotateCcw, PackageX } from "lucide-react";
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

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [maxPrice, setMaxPrice] = useState("");

  // Blade specific
  const [bladeSpeedClass, setBladeSpeedClass] = useState("");
  const [plyCount, setPlyCount] = useState("");
  const [bladeComposition, setBladeComposition] = useState("");
  const [handleType, setHandleType] = useState("");

  // Rubber specific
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-rose-600">Catalog</span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">อุปกรณ์เทเบิลเทนนิสทั้งหมด</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ค้นหาชื่อรุ่น หรือ แบรนด์..."
              className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white font-medium"
          >
            <option value="newest">มาใหม่ล่าสุด</option>
            <option value="bestseller">ขายดีที่สุด</option>
            <option value="price-asc">ราคา: ต่ำ → สูง</option>
            <option value="price-desc">ราคา: สูง → ต่ำ</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-5">
        <button
          onClick={() => setCategory("")}
          className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
            category === "" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          All Products
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.slug)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              category === c.slug
                ? "bg-rose-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-rose-600" /> ตัวกรองขั้นสูง
            </h2>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> ล้างค่า
            </button>
          </div>

          {/* Brand */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">แบรนด์ (Brand)</label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="">ทุกแบรนด์</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Max Price */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">งบประมาณสูงสุด (บาท)</label>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="">ไม่จำกัดราคา</option>
              <option value="1500">ไม่เกิน ฿1,500</option>
              <option value="3000">ไม่เกิน ฿3,000</option>
              <option value="5000">ไม่เกิน ฿5,000</option>
              <option value="8000">ไม่เกิน ฿8,000</option>
            </select>
          </div>

          {/* Blade Filters */}
          {(category === "" || category === "blades") && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-900">
                สเปคแผ่นไม้ (Blades)
              </div>
              <select
                value={bladeSpeedClass}
                onChange={(e) => setBladeSpeedClass(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">ความเร็ว: ทั้งหมด (OFF+/OFF/ALL)</option>
                {["OFF+", "OFF", "ALL+", "ALL", "ALL-"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={bladeComposition}
                onChange={(e) => setBladeComposition(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">วัสดุ: ทั้งหมด</option>
                {["Wood", "Carbon", "ALC", "ZLC"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={plyCount}
                onChange={(e) => setPlyCount(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">จำนวนชั้นไม้: ทั้งหมด</option>
                <option value="5">5 ชั้น (5-Ply)</option>
                <option value="7">7 ชั้น (7-Ply)</option>
              </select>
              <select
                value={handleType}
                onChange={(e) => setHandleType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">รูปทรงด้ามจับ: ทั้งหมด</option>
                <option value="FL">FL (Flared - หางปลา)</option>
                <option value="ST">ST (Straight - ด้ามตรง)</option>
                <option value="AN">AN (Anatomic)</option>
              </select>
            </div>
          )}

          {/* Rubber Filters */}
          {(category === "" || category === "rubbers") && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-900">
                สเปคยางปิงปอง (Rubbers)
              </div>
              <select
                value={playStyle}
                onChange={(e) => setPlayStyle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">สไตล์การเล่น: ทั้งหมด</option>
                <option value="Offensive">Offensive (บุก)</option>
                <option value="Allround">Allround (สมดุล)</option>
                <option value="Defensive">Defensive (รับ)</option>
              </select>
              <select
                value={rubberType}
                onChange={(e) => setRubberType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">ประเภทหน้ายาง: ทั้งหมด</option>
                <option value="Inverted">Inverted (ยางเรียบ)</option>
                <option value="Short Pips">Short Pips (เม็ดสั้น)</option>
                <option value="Long Pips">Long Pips (เม็ดยาว)</option>
                <option value="Anti">Anti (แอนตี้สปิน)</option>
              </select>
              <select
                value={spongeHardness}
                onChange={(e) => setSpongeHardness(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="">ความแข็งฟองน้ำ: ทั้งหมด</option>
                <option value="Soft">Soft</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Extra Hard">Extra Hard</option>
              </select>
            </div>
          )}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <PiggyMascotLoader text="กำลังค้นหาอุปกรณ์ที่เหมาะกับคุณ..." />
          ) : error ? (
            <div className="p-8 rounded-2xl border border-rose-200 bg-rose-50 text-center space-y-3">
              <p className="text-sm font-bold text-rose-700">{error}</p>
              <button
                onClick={fetchProducts}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                ลองใหม่อีกครั้ง
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center space-y-3 border border-dashed border-slate-300 rounded-2xl">
              <PackageX className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">ไม่พบสินค้าที่ตรงกับตัวกรอง</h3>
              <p className="text-xs text-slate-500">ลองปรับลดเงื่อนไขการค้นหาหรือล้างตัวกรองทั้งหมด</p>
              <button
                onClick={resetFilters}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                แสดงสินค้าทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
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
