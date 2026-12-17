"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatTHB } from "@/lib/format";

export default function CartPage() {
  const router = useRouter();
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDiscount(0);
      setAppliedCode(null);
      setCouponMsg(data.error || "โค้ดไม่ถูกต้อง");
      return;
    }
    setDiscount(data.coupon.discountAmount || 0);
    setAppliedCode(data.coupon.code);
    setCouponMsg(`ใช้โค้ด ${data.coupon.code} สำเร็จ (${data.coupon.description})`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">ตะกร้าสินค้าของคุณยังว่างอยู่</h1>
        <p className="text-sm text-slate-500">เลือกชมอุปกรณ์เทเบิลเทนนิส หรือลองประกอบไม้คู่ใจของคุณเอง</p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/shop" className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold">
            เลือกซื้อสินค้า
          </Link>
          <Link href="/custom-racket" className="px-6 py-3 rounded-xl bg-rose-600 text-white text-sm font-bold">
            Custom Racket Builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-8">ตะกร้าสินค้า (Shopping Cart)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.key}
              className="p-5 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-20 h-20 object-contain bg-slate-50 rounded-xl p-2 shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  {item.type === "CUSTOM_RACKET" && (
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold uppercase">
                      Custom Build
                    </span>
                  )}
                  <h3 className="font-bold text-slate-900 text-sm truncate">{item.title}</h3>
                </div>
                {item.subtitle && <p className="text-xs text-slate-500">{item.subtitle}</p>}
                {item.customRacket && (
                  <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl mt-2 space-y-0.5">
                    <div>Blade: {item.customRacket.bladeName} ({item.customRacket.bladeVariantName})</div>
                    <div>Red: {item.customRacket.redRubberName} ({item.customRacket.redVariantName})</div>
                    <div>Black: {item.customRacket.blackRubberName} ({item.customRacket.blackVariantName})</div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="flex items-center border border-slate-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    className="p-2 text-slate-600 hover:text-slate-900"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-24 text-right font-black text-slate-900 text-sm">
                  {formatTHB(item.unitPrice * item.quantity)}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.key)}
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                  title="ลบสินค้า"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-3xl border border-slate-200 bg-slate-50 space-y-5">
            <h2 className="font-black text-lg text-slate-900">สรุปยอดสั่งซื้อ</h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-rose-600" /> โค้ดส่วนลด (ลอง: PIGGY10, SAVE200)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="กรอกโค้ดส่วนลด"
                  className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl uppercase"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                >
                  ใช้โค้ด
                </button>
              </div>
              {couponMsg && (
                <p className={`text-xs font-medium ${appliedCode ? "text-emerald-600" : "text-rose-600"}`}>
                  {couponMsg}
                </p>
              )}
            </form>

            <div className="space-y-2 text-sm pt-3 border-t border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>ยอดรวมสินค้า</span>
                <span className="font-bold text-slate-900">{formatTHB(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>ส่วนลด ({appliedCode})</span>
                  <span className="font-bold">-{formatTHB(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-900 font-black text-base pt-2 border-t border-slate-200">
                <span>ยอดสุทธิ (ก่อนค่าส่ง)</span>
                <span className="text-rose-600">{formatTHB(Math.max(0, subtotal - discount))}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(appliedCode ? `/checkout?coupon=${encodeURIComponent(appliedCode)}` : "/checkout")
              }
              className="w-full py-3.5 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition-colors inline-flex items-center justify-center gap-2"
            >
              ดำเนินการชำระเงิน <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
