"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  Wrench,
  Home,
  Store,
  Award,
  Info,
} from "lucide-react";
import { PiggyLogo } from "./PiggyLogo";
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

  const centerTabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Marketplace", icon: Store },
    { href: "/custom-racket", label: "Custom Racket", icon: Wrench },
    { href: "/shop#brands", label: "Brands", icon: Award },
    { href: "/about", label: "About", icon: Info },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200/80">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-3">
        {/* Left: Brand + Pill Search (Facebook Style) */}
        <div className="flex items-center gap-2.5 flex-1 md:flex-initial">
          <Link href="/" className="shrink-0">
            <PiggyLogo size="sm" showText={false} />
          </Link>
          <span className="hidden sm:inline font-black text-lg tracking-tight text-[#1877F2]">
            piggypong
          </span>

          <form onSubmit={handleSearch} className="hidden md:flex relative w-60 lg:w-64 ml-1">
            <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาบน Piggy Pong..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#F0F2F5] text-[#050505] placeholder-[#65676B] rounded-full focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30 transition-all"
            />
          </form>
        </div>

        {/* Center: Facebook-style Icon Navigation Tabs */}
        <nav className="hidden lg:flex items-center h-full gap-1">
          {centerTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname === tab.href || (tab.href === "/shop" && pathname === "/shop");
            return (
              <Link
                key={tab.href}
                href={tab.href}
                title={tab.label}
                className={`relative h-full px-6 xl:px-8 flex items-center justify-center gap-2 text-sm font-semibold transition-colors rounded-lg my-1 ${
                  active
                    ? "text-[#1877F2]"
                    : "text-[#65676B] hover:bg-[#F0F2F5]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="hidden xl:inline text-xs font-bold">{tab.label}</span>
                {active && (
                  <span className="absolute bottom-0 left-1 right-1 h-[3px] bg-[#1877F2] rounded-t-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Circular Action Buttons */}
        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1877F2] text-white text-xs font-bold hover:bg-[#166FE5] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            href="/cart"
            className="relative w-10 h-10 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors"
            aria-label="Shopping Cart"
            title="ตะกร้าสินค้า"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E41E3F] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                {totalItems}
              </span>
            )}
          </Link>

          <Link
            href={user ? "/account" : "/login"}
            className="h-10 px-2.5 sm:px-3 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] transition-colors inline-flex items-center gap-2"
            title={user ? user.name : "เข้าสู่ระบบ / สมัครสมาชิก"}
          >
            <div className="w-7 h-7 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-xs font-bold">
              {user ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <span className="hidden xl:inline text-xs font-bold max-w-[100px] truncate">
              {user ? user.name.split(" ")[0] : "เข้าสู่ระบบ"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาบน Piggy Pong..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#F0F2F5] rounded-full focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-1">
            {centerTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-bold text-[#050505] hover:bg-[#F0F2F5] flex items-center gap-3"
                >
                  <Icon className="w-4 h-4 text-[#1877F2]" />
                  {tab.label}
                </Link>
              );
            })}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-bold text-white bg-[#1877F2]"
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
