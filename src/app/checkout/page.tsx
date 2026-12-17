"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { QrCode, CreditCard, Landmark, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatTHB } from "@/lib/format";
import { PiggyMascotLoader } from "@/components/PiggyLogo";

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  estimatedDays: string;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, subtotal, user, clearCart, showToast } = useCart();

  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"PROMPTPAY" | "CREDIT_CARD" | "BANK_TRANSFER" | "SLIP_UPLOAD">("PROMPTPAY");

  const [shippingName, setShippingName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [couponCode, setCouponCode] = useState(searchParams.get("coupon") || "");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freeShipping, setFreeShipping] = useState(false);

  const [slipUrl, setSlipUrl] = useState("");
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/shipping")
      .then((r) => r.json())
      .then((d) => {
        setShippingMethods(d.methods || []);
        if (d.methods?.[0]) setSelectedShipping(d.methods[0].id);
      });
  }, []);

  useEffect(() => {
    if (user) {
      setShippingName((prev) => prev || user.name);
      setShippingPhone((prev) => prev || user.phone || "");
      fetch("/api/addresses")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const def = d?.addresses?.[0];
          if (def) {
            setShippingAddress(
              `${def.line1}${def.district ? `, ${def.district}` : ""}, ${def.province} ${def.postalCode}`
            );
          }
        })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (couponCode && subtotal > 0) {
      fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.coupon) {
            setDiscountAmount(d.coupon.discountAmount || 0);
            setFreeShipping(Boolean(d.coupon.freeShipping));
          }
        })
        .catch(() => {});
    }
  }, [couponCode, subtotal]);

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlip(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setSlipUrl(data.url);
        showToast("อัปโหลดสลิปเรียบร้อยแล้ว");
      } else {
        showToast(data.error || "อัปโหลดไม่สำเร็จ");
      }
    } finally {
      setUploadingSlip(false);
    }
  };

  const activeShipping = shippingMethods.find((m) => m.id === selectedShipping);
  const shippingCost = freeShipping ? 0 : activeShipping?.baseCost || 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          shippingName,
          shippingPhone,
          shippingAddress,
          shippingMethodId: selectedShipping,
          paymentMethod,
          couponCode: couponCode || undefined,
          slipUrl: slipUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ไม่สามารถยืนยันคำสั่งซื้อได้");
        return;
      }
      clearCart();
      setCreatedOrderNumber(data.order.orderNumber);
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrderNumber) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
        <h1 className="text-3xl font-black text-slate-900">บันทึกคำสั่งซื้อเรียบร้อย!</h1>
        <p className="text-sm text-slate-600">
          หมายเลขคำสั่งซื้อของคุณคือ{" "}
          <strong className="text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">{createdOrderNumber}</strong>
        </p>
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          สถานะปัจจุบัน:{" "}
          <strong>{slipUrl ? "รอตรวจสอบสลิป (Payment Verification)" : "รอชำระเงิน (Pending Payment)"}</strong>
          <br />
          (ระบบเชื่อมต่อ Payment Gateway อยู่ในโหมด Demo จึงยังไม่มีการตัดเงินอัตโนมัติ)
        </div>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/account" className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold">
            ติดตามสถานะคำสั่งซื้อ
          </Link>
          <Link href="/shop" className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-bold">
            เลือกซื้อสินค้าต่อ
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-black text-slate-900">ไม่มีสินค้าในตะกร้า</h1>
        <button onClick={() => router.push("/shop")} className="px-6 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold">
          กลับไปหน้าร้านค้า
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-8">ชำระเงิน (Checkout)</h1>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Info */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="font-black text-lg text-slate-900">1. ข้อมูลการจัดส่ง</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700">ชื่อ-นามสกุลผู้รับ *</label>
                <input
                  required
                  type="text"
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">เบอร์โทรศัพท์ *</label>
                <input
                  required
                  type="tel"
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">ที่อยู่จัดส่ง *</label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="บ้านเลขที่, ถนน, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์"
                className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Shipping Method */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3">
            <h2 className="font-black text-lg text-slate-900">2. วิธีจัดส่ง</h2>
            {shippingMethods.map((m) => (
              <label
                key={m.id}
                className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer ${
                  selectedShipping === m.id ? "border-rose-600 bg-rose-50/30" : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping"
                    checked={selectedShipping === m.id}
                    onChange={() => setSelectedShipping(m.id)}
                    className="accent-rose-600"
                  />
                  <div>
                    <div className="font-bold text-sm text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.description} ({m.estimatedDays})</div>
                  </div>
                </div>
                <span className="font-bold text-sm text-slate-900">
                  {freeShipping || m.baseCost === 0 ? "ฟรี" : formatTHB(m.baseCost)}
                </span>
              </label>
            ))}
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="font-black text-lg text-slate-900">3. ช่องทางการชำระเงิน</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: "PROMPTPAY", label: "PromptPay QR", icon: QrCode },
                { id: "CREDIT_CARD", label: "Credit Card", icon: CreditCard },
                { id: "BANK_TRANSFER", label: "Bank Transfer", icon: Landmark },
                { id: "SLIP_UPLOAD", label: "Upload Slip", icon: Upload },
              ].map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
                      active ? "border-rose-600 bg-rose-50 text-rose-600" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {pm.label}
                  </button>
                );
              })}
            </div>

            {paymentMethod === "PROMPTPAY" && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <div className="w-32 h-32 mx-auto bg-white border border-slate-300 rounded-xl flex items-center justify-center">
                  <QrCode className="w-20 h-20 text-slate-800" />
                </div>
                <div className="text-xs font-bold text-slate-900">PromptPay: 081-999-8888 (PIGGY PONG)</div>
                <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg">
                  Demo Mode: โครงสร้างพร้อมเชื่อมต่อ Omise/GB Prime Pay QR API จริง สถานะจะรอตรวจสอบจนกว่าจะมี Webhook หรือแนบสลิป
                </p>
              </div>
            )}

            {paymentMethod === "CREDIT_CARD" && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="font-bold text-slate-900">Credit / Debit Card (Demo Gateway Structure)</div>
                <p>ระบบเตรียม Tokenization สำหรับ Omise / Stripe ไว้รองรับแล้ว คำสั่งซื้อจะถูกสร้างเป็นสถานะ Pending Payment เพื่อรอการยืนยันจาก Gateway จริง</p>
              </div>
            )}

            {(paymentMethod === "BANK_TRANSFER" || paymentMethod === "SLIP_UPLOAD" || paymentMethod === "PROMPTPAY") && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-900">แนบสลิปการโอนเงิน (ธนาคารกสิกรไทย 012-3-45678-9 บจก. พิกกี้ปอง)</div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadSlip}
                  className="text-xs block w-full text-slate-600"
                />
                {uploadingSlip && <p className="text-xs text-slate-500">กำลังอัปโหลด...</p>}
                {slipUrl && (
                  <p className="text-xs text-emerald-600 font-bold">✓ อัปโหลดสลิปสำเร็จ ({slipUrl})</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 p-6 rounded-3xl bg-slate-900 text-white space-y-5">
            <h2 className="font-black text-lg border-b border-slate-800 pb-3">สรุปคำสั่งซื้อ ({items.length} รายการ)</h2>
            <div className="space-y-2.5 max-h-60 overflow-y-auto text-xs">
              {items.map((it) => (
                <div key={it.key} className="flex justify-between gap-3">
                  <span className="text-slate-300 truncate">
                    {it.title} × {it.quantity}
                  </span>
                  <span className="font-bold shrink-0">{formatTHB(it.unitPrice * it.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>ยอดรวมสินค้า</span>
                <span>{formatTHB(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>ส่วนลด ({couponCode})</span>
                  <span>-{formatTHB(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>ค่าจัดส่ง</span>
                <span>{shippingCost === 0 ? "ฟรี" : formatTHB(shippingCost)}</span>
              </div>
              <div className="flex justify-between font-black text-lg pt-3 border-t border-slate-800">
                <span>ยอดชำระสุทธิ</span>
                <span className="text-rose-400">{formatTHB(totalAmount)}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 text-white font-bold text-sm transition-colors"
            >
              {submitting ? "กำลังบันทึกคำสั่งซื้อ..." : "ยืนยันคำสั่งซื้อ"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<PiggyMascotLoader />}>
      <CheckoutContent />
    </Suspense>
  );
}
