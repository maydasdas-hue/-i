"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiggyLogo } from "./PiggyLogo";
import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="relative z-10 bg-slate-950 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="bg-white inline-block px-3.5 py-2 rounded-xl">
            <PiggyLogo size="sm" />
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            ศูนย์รวมอุปกรณ์เทเบิลเทนนิสระดับมืออาชีพ พร้อมบริการประกอบไม้ Custom Racket Builder โดยช่างผู้เชี่ยวชาญ
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">หมวดหมู่สินค้า</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/shop?category=blades" className="hover:text-rose-400 transition-colors">Table Tennis Blades</Link></li>
            <li><Link href="/shop?category=rubbers" className="hover:text-rose-400 transition-colors">Table Tennis Rubbers</Link></li>
            <li><Link href="/shop?category=complete-rackets" className="hover:text-rose-400 transition-colors">Complete Rackets</Link></li>
            <li><Link href="/shop?category=balls" className="hover:text-rose-400 transition-colors">3-Star Balls &amp; Shoes</Link></li>
            <li><Link href="/custom-racket" className="text-rose-400 font-semibold hover:text-rose-300">Custom Racket Builder</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">บริการลูกค้า</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/account" className="hover:text-rose-400 transition-colors">ติดตามสถานะคำสั่งซื้อ</Link></li>
            <li><Link href="/cart" className="hover:text-rose-400 transition-colors">ตะกร้าสินค้า &amp; ชำระเงิน</Link></li>
            <li><Link href="/about" className="hover:text-rose-400 transition-colors">เกี่ยวกับ ARNON SHOP</Link></li>
            <li><Link href="/about#pdpa" className="hover:text-rose-400 transition-colors">นโยบายความเป็นส่วนตัว (PDPA)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">ติดต่อเรา</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>99/12 ถนนพระราม 9 เขตห้วยขวาง กรุงเทพฯ 10310</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-rose-500 shrink-0" />
              <span>02-999-8888 (เปิดทุกวัน 10:00 - 20:00)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-rose-500 shrink-0" />
              <span>support@arnonshop.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-5 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ARNON SHOP Table Tennis Shop. All rights reserved.
      </div>
    </footer>
  );
}
