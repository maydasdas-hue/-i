"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Save } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface InvItem {
  id: string;
  quantity: number;
  lowStockThreshold: number;
  product: { name: string; sku: string; brand: { name: string } };
  variant?: { name: string; sku: string } | null;
}

export default function AdminInventoryPage() {
  const { showToast } = useCart();
  const [items, setItems] = useState<InvItem[]>([]);
  const [edits, setEdits] = useState<Record<string, number>>({});

  const loadInv = async () => {
    const res = await fetch("/api/admin/inventory", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  };

  useEffect(() => {
    loadInv();
  }, []);

  const saveStock = async (id: string) => {
    const quantity = edits[id];
    if (quantity === undefined) return;
    const res = await fetch("/api/admin/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, quantity }),
    });
    if (res.ok) {
      showToast("อัปเดตสต็อกสินค้าแล้ว");
      loadInv();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">จัดการสต็อกสินค้า (Inventory)</h1>
        <p className="text-xs text-slate-500">ตรวจสอบและอัปเดตจำนวนคงเหลือแยกตาม Variant</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3">สินค้า</th>
                <th className="px-4 py-3">Variant / SKU</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3">จำนวนคงเหลือ</th>
                <th className="px-4 py-3 text-right">บันทึก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((it) => {
                const isLow = it.quantity <= it.lowStockThreshold;
                const val = edits[it.id] ?? it.quantity;
                return (
                  <tr key={it.id} className={isLow ? "bg-amber-50/40" : ""}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{it.product.name}</div>
                      <div className="text-xs text-slate-500">{it.product.brand.name}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {it.variant?.name || "Standard"} ({it.variant?.sku || it.product.sku})
                    </td>
                    <td className="px-4 py-3">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                          <AlertTriangle className="w-3 h-3" /> ใกล้หมด
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">ปกติ</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={val}
                        onChange={(e) => setEdits({ ...edits, [it.id]: Number(e.target.value) })}
                        className="w-20 px-2.5 py-1 text-sm border border-slate-200 rounded-lg font-bold"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => saveStock(it.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-rose-600"
                      >
                        <Save className="w-3.5 h-3.5" /> บันทึก
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
