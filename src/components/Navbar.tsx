"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, ShoppingBag, User, Menu, X, ShieldCheck, Wrench } from "lucide-react";
import { PiggyLogo, MinimalPigIcon } from "./PiggyLogo";
import { useCart } from "@/context/CartContext";

export function Navbar() {
  const { totalItems, user } = useCart();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Hide storefront navbar inside /admin
  if (pathname?.startsWith("/admin")) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setMobileOpen(false);
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/custom-racket", label: "Custom Racket", highlight: true },
    { href: "/shop#brands", label: "Brands" },
    { href: "/about", label: "About Us" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top thin announcement bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-pink-950 text-white text-[11px] font-medium py-1.5 px-4 text-center tracking-wide flex items-center justify-center gap-1.5">
        <MinimalPigIcon className="w-3.5 h-3.5 text-pink-300 shrink-0" />
        <span>FREE ASSEMBLY &amp; EDGE TAPE FOR ALL CUSTOM RACKETS · ใช้โค้ด{" "}
        <span className="text-pink-300 font-bold">PIGGY10</span> ลดทันที 10%</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="shrink-0">
            <PiggyLogo size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                    link.highlight
                      ? "text-pink-600 hover:bg-pink-50"
                      : active
                      ? "text-slate-900 bg-pink-50/70"
                      : "text-slate-600 hover:text-slate-900 hover:bg-pink-50/50"
                  }`}
                >
                  {link.highlight && <Wrench className="w-3.5 h-3.5" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาไม้, ยาง, แบรนด์ (เช่น Viscaria, Tenergy)..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-400/20 focus:border-pink-400 transition-all"
          />
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/account" : "/login"}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-700 transition-colors inline-flex items-center gap-2"
            title={user ? user.name : "เข้าสู่ระบบ / สมัครสมาชิก"}
          >
            <User className="w-5 h-5" />
            <span className="hidden xl:inline text-sm font-medium max-w-[110px] truncate">
              {user ? user.name.split(" ")[0] : "Account"}
            </span>
          </Link>

          <Link
            href="/cart"
            className="relative p-2 rounded-full hover:bg-slate-100 text-slate-700 transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาสินค้าหรือแบรนด์..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  link.highlight ? "text-rose-600 bg-rose-50" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
