"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DollarSign, ShoppingBag, Users, Boxes, AlertTriangle, TrendingUp } from "lucide-react";
import { formatTHB } from "@/lib/format";
import { PiggyMascotLoader } from "@/components/PiggyLogo";

interface AnalyticsData {
  summary: {
    totalRevenue: number;
    orderCount: number;
    customersCount: number;
    totalStock: number;
    lowStockCount: number;
  };
  lowStockItems: { id: string; productName: string; variantName: string; quantity: number }[];
  salesChart: { date: string; revenue: number }[];
  topProducts: { name: string; brand: string; category: string; qty: number; revenue: number }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics", { cache: "no-store" })
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) return <PiggyMascotLoader text="กำลังโหลดรายงานยอดขาย..." />;

  const maxRev = Math.max(1, ...data.salesChart.map((d) => d.revenue));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Admin Dashboard</h1>
        <p className="text-xs text-slate-500 mt-1">ภาพรวมยอดขาย คำสั่งซื้อ สินค้าคงเหลือ และรายงาน</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ยอดขายรวม (Total Revenue)</span>
            <DollarSign className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{formatTHB(data.summary.totalRevenue)}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>คำสั่งซื้อ (Orders)</span>
            <ShoppingBag className="w-4 h-4 text-slate-900" />
          </div>
          <div className="text-2xl font-black text-slate-900">{data.summary.orderCount}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ลูกค้าสมาชิก (Customers)</span>
            <Users className="w-4 h-4 text-slate-900" />
          </div>
          <div className="text-2xl font-black text-slate-900">{data.summary.customersCount}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>สินค้าคงเหลือ (Total Stock)</span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {data.summary.totalStock}{" "}
            {data.summary.lowStockCount > 0 && (
              <span className="text-xs font-bold text-amber-600">({data.summary.lowStockCount} ใกล้หมด)</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <h2 className="font-black text-base text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-rose-600" /> กราฟยอดขายรายวัน (Daily Sales)
          </h2>
          {data.salesChart.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">ยังไม่มีข้อมูลยอดขาย</p>
          ) : (
            <div className="flex items-end gap-4 h-48 pt-4">
              {data.salesChart.map((bar) => (
                <div key={bar.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-bold text-slate-600">{formatTHB(bar.revenue)}</span>
                  <div
                    className="w-full max-w-[48px] bg-rose-600 rounded-t-lg transition-all"
                    style={{ height: `${Math.max(12, Math.round((bar.revenue / maxRev) * 100))}%` }}
                  />
                  <span className="text-[10px] text-slate-400">{bar.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-base text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> แจ้งเตือนสินค้าใกล้หมด
            </h2>
            <Link href="/admin/inventory" className="text-xs font-bold text-rose-600">จัดการสต็อก</Link>
          </div>
          {data.lowStockItems.length === 0 ? (
            <p className="text-xs text-emerald-600 font-medium">สต็อกสินค้าทุกรายการอยู่ในเกณฑ์ปกติ</p>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {data.lowStockItems.map((it) => (
                <div key={it.id} className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{it.productName}</div>
                    <div className="text-slate-500">{it.variantName}</div>
                  </div>
                  <span className="font-black text-amber-700">เหลือ {it.quantity}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
        <h2 className="font-black text-base text-slate-900">สินค้าขายดี (Top Selling Products)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2">สินค้า</th>
                <th className="py-2">แบรนด์</th>
                <th className="py-2">หมวดหมู่</th>
                <th className="py-2 text-right">จำนวนขาย</th>
                <th className="py-2 text-right">รายได้</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.topProducts.map((tp, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-bold text-slate-900">{tp.name}</td>
                  <td className="py-3 text-slate-600">{tp.brand}</td>
                  <td className="py-3 text-slate-600">{tp.category}</td>
                  <td className="py-3 text-right font-bold">{tp.qty}</td>
                  <td className="py-3 text-right font-black text-rose-600">{formatTHB(tp.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
