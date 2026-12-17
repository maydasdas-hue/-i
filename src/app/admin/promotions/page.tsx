"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { formatTHB } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface Coupon {
  id: string;
  code: string;
  description: string;
  type: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
  value: number;
  minOrderAmount: number;
  usedCount: number;
}

export default function AdminPromotionsPage() {
  const { showToast } = useCart();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"PERCENTAGE" | "FIXED" | "FREE_SHIPPING">("PERCENTAGE");
  const [value, setValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("1000");

  const loadCoupons = async () => {
    const res = await fetch("/api/admin/coupons", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setCoupons(d.coupons || []);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, description, type, value: Number(value), minOrderAmount: Number(minOrderAmount) }),
    });
    if (res.ok) {
      showToast("สร้างโค้ดส่วนลดแล้ว");
      setCode("");
      setDescription("");
      loadCoupons();
    } else {
      const d = await res.json();
      showToast(d.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/admin/coupons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">โปรโมชันและคูปอง (Promotions)</h1>
        <p className="text-xs text-slate-500">สร้างโค้ดส่วนลด % / จำนวนเงิน / ส่งฟรี</p>
      </div>

      <form onSubmit={handleCreate} className="p-6 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
        <div>
          <label className="text-xs font-bold text-slate-700">โค้ดคูปอง</label>
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SPIN20" className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl uppercase" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">ประเภท</label>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white">
            <option value="PERCENTAGE">ลดเป็น %</option>
            <option value="FIXED">ลดเป็นบาท</option>
            <option value="FREE_SHIPPING">ส่งฟรี</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">มูลค่า</label>
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">ขั้นต่ำ (บาท)</label>
          <input type="number" value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">คำอธิบาย</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="รายละเอียดโปรโมชัน" className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        </div>
        <button type="submit" className="py-2.5 px-4 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-rose-700">
          <Plus className="w-4 h-4" /> สร้างคูปอง
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="p-5 rounded-2xl bg-white border border-slate-200 flex justify-between items-start">
            <div className="space-y-1">
              <div className="font-black text-base text-rose-600">{c.code}</div>
              <div className="text-xs text-slate-600">{c.description}</div>
              <div className="text-xs font-bold text-slate-900 pt-1">
                {c.type === "PERCENTAGE" ? `ลด ${c.value}%` : c.type === "FIXED" ? `ลด ${formatTHB(c.value)}` : "จัดส่งฟรี"} · ขั้นต่ำ {formatTHB(c.minOrderAmount)}
              </div>
              <div className="text-[11px] text-slate-400">ถูกใช้แล้ว {c.usedCount} ครั้ง</div>
            </div>
            <button onClick={() => handleDelete(c.id)} className="text-slate-400 hover:text-rose-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
