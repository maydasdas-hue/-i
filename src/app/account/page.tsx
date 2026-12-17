"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Package, MapPin, Heart, User, LogOut, Trash2, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatTHB, ORDER_STATUS_LABELS } from "@/lib/format";
import { PiggyMascotLoader } from "@/components/PiggyLogo";

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  trackingNumber?: string | null;
  createdAt: string;
  items: { id: string; title: string; quantity: number; totalPrice: number }[];
}

interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  province: string;
  postalCode: string;
}

interface WishlistItem {
  id: string;
  product: { id: string; name: string; slug: string; price: number; images: string[]; brand: { name: string } };
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, showToast } = useCart();

  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  const [newAddr, setNewAddr] = useState({ label: "Home", fullName: "", phone: "", line1: "", province: "Bangkok", postalCode: "" });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
      Promise.all([
        fetch("/api/orders").then((r) => r.json()),
        fetch("/api/addresses").then((r) => r.json()),
        fetch("/api/wishlist").then((r) => r.json()),
      ]).then(([o, a, w]) => {
        setOrders(o.orders || []);
        setAddresses(a.addresses || []);
        setWishlist(w.items || []);
      });
    }
  }, [user, authLoading, router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    router.push("/");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: profileName, phone: profilePhone }),
    });
    if (res.ok) {
      await refreshUser();
      showToast("อัปเดตข้อมูลส่วนตัวเรียบร้อยแล้ว");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddr),
    });
    if (res.ok) {
      const d = await res.json();
      setAddresses((prev) => [d.address, ...prev]);
      setNewAddr({ label: "Home", fullName: "", phone: "", line1: "", province: "Bangkok", postalCode: "" });
      showToast("เพิ่มที่อยู่ใหม่แล้ว");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch("/api/addresses", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  if (authLoading || !user) return <PiggyMascotLoader />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900">สวัสดี, {user.name}</h1>
          <p className="text-xs text-slate-500">{user.email} · {user.role}</p>
        </div>
        <div className="flex items-center gap-2">
          {user.role === "ADMIN" && (
            <Link href="/admin" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
              เปิด Admin Dashboard
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:text-rose-600 inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> ออกจากระบบ
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders", label: "คำสั่งซื้อ & ติดตามพัสดุ", icon: Package },
          { id: "addresses", label: "ที่อยู่จัดส่ง", icon: MapPin },
          { id: "wishlist", label: "รายการโปรด (Wishlist)", icon: Heart },
          { id: "profile", label: "ข้อมูลส่วนตัว", icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                tab === t.id ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">ยังไม่มีประวัติคำสั่งซื้อ</p>
          ) : (
            orders.map((o) => {
              const st = ORDER_STATUS_LABELS[o.status] || { label: o.status, th: o.status, color: "bg-slate-100 text-slate-700" };
              return (
                <div key={o.id} className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="font-black text-slate-900">{o.orderNumber}</span>
                      <span className="text-xs text-slate-400 ml-3">
                        {new Date(o.createdAt).toLocaleDateString("th-TH")}
                      </span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${st.color}`}>
                      {st.th} ({st.label})
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {o.items.map((it) => (
                      <div key={it.id} className="flex justify-between text-slate-700">
                        <span>{it.title} × {it.quantity}</span>
                        <span className="font-bold">{formatTHB(it.totalPrice)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-sm">
                    {o.trackingNumber ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 bg-cyan-50 px-3 py-1.5 rounded-lg">
                        <Truck className="w-4 h-4" /> Tracking: {o.trackingNumber}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">ยังไม่มีเลขพัสดุ</span>
                    )}
                    <div className="font-black text-slate-900">ยอดสุทธิ: {formatTHB(o.totalAmount)}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Addresses */}
      {tab === "addresses" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form onSubmit={handleAddAddress} className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
            <h3 className="font-bold text-sm text-slate-900">เพิ่มที่อยู่จัดส่งใหม่</h3>
            <input
              required
              placeholder="ชื่อผู้รับ"
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              required
              placeholder="เบอร์โทรศัพท์"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <input
              required
              placeholder="ที่อยู่ (บ้านเลขที่, ถนน, แขวง/เขต)"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="จังหวัด"
                value={newAddr.province}
                onChange={(e) => setNewAddr({ ...newAddr, province: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
              />
              <input
                required
                placeholder="รหัสไปรษณีย์"
                value={newAddr.postalCode}
                onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
              บันทึกที่อยู่
            </button>
          </form>

          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl border border-slate-200 bg-white flex justify-between items-start">
                <div className="text-sm space-y-0.5">
                  <div className="font-bold text-slate-900">{a.fullName} ({a.phone})</div>
                  <div className="text-xs text-slate-600">{a.line1}, {a.province} {a.postalCode}</div>
                </div>
                <button onClick={() => handleDeleteAddress(a.id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wishlist */}
      {tab === "wishlist" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {wishlist.length === 0 ? (
            <p className="text-sm text-slate-500">ยังไม่มีสินค้าในรายการโปรด</p>
          ) : (
            wishlist.map((w) => (
              <Link key={w.id} href={`/product/${w.product.slug}`} className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center gap-3 hover:border-rose-500">
                <img src={w.product.images[0]} alt={w.product.name} className="w-16 h-16 object-contain bg-slate-50 rounded-xl p-1.5" />
                <div>
                  <div className="text-xs font-bold text-rose-600">{w.product.brand.name}</div>
                  <div className="text-sm font-bold text-slate-900">{w.product.name}</div>
                  <div className="text-sm font-black text-slate-900 mt-1">{formatTHB(w.product.price)}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Profile */}
      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className="max-w-md p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">ชื่อ-นามสกุล</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">เบอร์โทรศัพท์</label>
            <input
              type="text"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
            บันทึกข้อมูล
          </button>
        </form>
      )}
    </div>
  );
}
