"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { formatTHB } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  totalStock: number;
  isActive: boolean;
  category: { id: string; name: string };
  brand: { id: string; name: string };
}

export default function AdminProductsPage() {
  const { showToast } = useCart();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    stock: "10",
    categoryId: "",
    brandId: "",
    imageUrl: "/images/products/blade-alc.svg",
    isBestSeller: false,
    isNewArrival: true,
    bladeSpeedClass: "",
    playStyle: "",
  });

  const loadData = async () => {
    const [pRes, cRes, bRes] = await Promise.all([
      fetch("/api/products?includeInactive=true", { cache: "no-store" }),
      fetch("/api/categories"),
      fetch("/api/brands"),
    ]);
    const pData = await pRes.json();
    const cData = await cRes.json();
    const bData = await bRes.json();
    setProducts(pData.products || []);
    setCategories(cData.categories || []);
    setBrands(bData.brands || []);
    if (cData.categories?.[0] && !form.categoryId) {
      setForm((f) => ({ ...f, categoryId: cData.categories[0].id, brandId: bData.brands?.[0]?.id || "" }));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setForm((f) => ({ ...f, imageUrl: data.url }));
      showToast("อัปโหลดรูปภาพสินค้าแล้ว");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        images: [form.imageUrl],
        attributes:
          form.bladeSpeedClass || form.playStyle
            ? {
                bladeSpeedClass: form.bladeSpeedClass || null,
                playStyle: form.playStyle || null,
                speedRating: 85,
                spinRating: 85,
                controlRating: 85,
              }
            : undefined,
      }),
    });
    if (res.ok) {
      showToast("เพิ่มสินค้าใหม่เรียบร้อยแล้ว");
      setShowModal(false);
      loadData();
    } else {
      const d = await res.json();
      showToast(d.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันการลบสินค้านี้?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("ลบสินค้าเรียบร้อย");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">จัดการสินค้า (Products)</h1>
          <p className="text-xs text-slate-500">ทั้งหมด {products.length} รายการ</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-700"
        >
          <Plus className="w-4 h-4" /> เพิ่มสินค้าใหม่
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">ชื่อสินค้า</th>
                <th className="px-4 py-3">หมวดหมู่</th>
                <th className="px-4 py-3">แบรนด์</th>
                <th className="px-4 py-3 text-right">ราคา</th>
                <th className="px-4 py-3 text-right">สต็อก</th>
                <th className="px-4 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{p.sku}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.category.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.brand.name}</td>
                  <td className="px-4 py-3 text-right font-bold">{formatTHB(p.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${p.totalStock <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>
                      {p.totalStock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-lg text-slate-900">เพิ่มสินค้าใหม่</h2>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input required placeholder="ชื่อสินค้า" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="SKU (เช่น BTF-NEW-01)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                <input required type="number" placeholder="ราคา (บาท)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl">
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="สต็อกเริ่มต้น" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
                <select value={form.bladeSpeedClass} onChange={(e) => setForm({ ...form, bladeSpeedClass: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl">
                  <option value="">Speed Class (ถ้ามี)</option>
                  {["OFF+", "OFF", "ALL+", "ALL"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <textarea rows={2} placeholder="รายละเอียดสินค้า" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">อัปโหลดรูปภาพสินค้า</label>
                <input type="file" accept="image/*" onChange={handleUploadImage} className="text-xs" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold">บันทึกสินค้า</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
