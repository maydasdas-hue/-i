"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem("piggypong_pdpa_consent");
    if (!accepted) setVisible(true);
  }, []);

  if (!visible) return null;

  const accept = () => {
    localStorage.setItem("piggypong_pdpa_consent", new Date().toISOString());
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl p-5">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-rose-50 text-rose-600 shrink-0">
          <Shield className="w-5 h-5" />
        </div>
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-slate-900">นโยบายคุกกี้และความเป็นส่วนตัว (PDPA)</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            PIGGY PONG ใช้คุกกี้ที่จำเป็นต่อการทำงานของระบบตะกร้าสินค้าและการเข้าสู่ระบบ เพื่อมอบประสบการณ์การใช้งานที่ดีที่สุด{" "}
            <Link href="/about#pdpa" className="text-rose-600 underline font-medium">
              อ่านเพิ่มเติม
            </Link>
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={accept}
              className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              ยอมรับทั้งหมด
            </button>
            <button
              onClick={accept}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50"
            >
              เฉพาะที่จำเป็น
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
