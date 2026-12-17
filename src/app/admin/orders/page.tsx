"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Printer, Truck, Wrench } from "lucide-react";
import { formatTHB, ORDER_STATUS_LABELS } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  trackingNumber?: string | null;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  createdAt: string;
  items: {
    id: string;
    title: string;
    quantity: number;
    totalPrice: number;
    customRacket?: {
      id: string;
      name: string;
      components: { id: string; role: string; label: string }[];
    } | null;
  }[];
  payments: { id: string; method: string; status: string; slipUrl?: string | null }[];
}

export default function AdminOrdersPage() {
  const { showToast } = useCart();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});

  const loadOrders = async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setOrders(d.orders || []);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateOrder = async (id: string, payload: Record<string, unknown>) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast("อัปเดตคำสั่งซื้อเรียบร้อย");
      loadOrders();
    }
  };

  const filtered = statusFilter === "ALL" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-900">จัดการคำสั่งซื้อ (Orders)</h1>
          <p className="text-xs text-slate-500">ตรวจสอบสลิป อัปเดตสถานะ ประกอบไม้ และเลขพัสดุ</p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50"
        >
          <Printer className="w-4 h-4" /> พิมพ์ใบสั่งซื้อ
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {["ALL", ...Object.keys(ORDER_STATUS_LABELS)].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              statusFilter === st ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {st === "ALL" ? "ทั้งหมด" : ORDER_STATUS_LABELS[st].th}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((o) => {
          const stInfo = ORDER_STATUS_LABELS[o.status] || { th: o.status, color: "bg-slate-100" };
          const payment = o.payments[0];
          const trackingVal = trackingInputs[o.id] ?? o.trackingNumber ?? "";

          return (
            <div key={o.id} className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <span className="font-black text-slate-900">{o.orderNumber}</span>
                  <span className="text-xs text-slate-500 ml-3">
                    {o.shippingName} · {o.shippingPhone}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${stInfo.color}`}>{stInfo.th}</span>
                  <span className="font-black text-slate-900">{formatTHB(o.totalAmount)}</span>
                </div>
              </div>

              <div className="text-xs text-slate-600">ที่อยู่จัดส่ง: {o.shippingAddress}</div>

              {/* Items + Custom Racket specs */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-xl text-xs">
                {o.items.map((it) => (
                  <div key={it.id} className="space-y-1">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{it.title} × {it.quantity}</span>
                      <span>{formatTHB(it.totalPrice)}</span>
                    </div>
                    {it.customRacket && (
                      <div className="pl-3 border-l-2 border-rose-500 text-slate-600 space-y-0.5">
                        <div className="font-bold text-rose-600 flex items-center gap-1">
                          <Wrench className="w-3 h-3" /> รายละเอียดประกอบไม้:
                        </div>
                        {it.customRacket.components.map((c) => (
                          <div key={c.id}>• [{c.role}] {c.label}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Payment & Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 print:hidden">
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-slate-700">
                    ชำระเงิน: {payment?.method} ({payment?.status})
                  </span>
                  {payment?.slipUrl && (
                    <a
                      href={payment.slipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-rose-600 underline font-bold"
                    >
                      ดูสลิปโอนเงิน
                    </a>
                  )}
                  {payment?.status !== "VERIFIED" && (
                    <button
                      onClick={() => updateOrder(o.id, { verifyPayment: true })}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> ยืนยันยอดชำระ
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrder(o.id, { status: e.target.value })}
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white font-bold"
                  >
                    {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v.th}</option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="เลขพัสดุ (Tracking)"
                      value={trackingVal}
                      onChange={(e) => setTrackingInputs({ ...trackingInputs, [o.id]: e.target.value })}
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg w-36"
                    />
                    <button
                      onClick={() => updateOrder(o.id, { trackingNumber: trackingVal, status: "SHIPPING" })}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" /> บันทึกพัสดุ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
