"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PiggyLogo } from "@/components/PiggyLogo";
import { useCart } from "@/context/CartContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useCart();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password, phone };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "เกิดข้อผิดพลาด");
        return;
      }
      await refreshUser();
      showToast(mode === "login" ? "เข้าสู่ระบบสำเร็จ!" : "สมัครสมาชิกสำเร็จ!");
      router.push(data.user.role === "ADMIN" ? "/admin" : "/account");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    const res = await fetch("/api/auth/google");
    if (!res.ok) {
      const d = await res.json();
      setError(d.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-3xl border border-slate-200 bg-white shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <PiggyLogo size="md" className="mx-auto" />
          <h1 className="text-2xl font-black text-slate-900 pt-2">
            {mode === "login" ? "เข้าสู่ระบบสมาชิก" : "สมัครสมาชิก PIGGY PONG"}
          </h1>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(null); }}
            className={`py-2 rounded-lg transition-all ${mode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(null); }}
            className={`py-2 rounded-lg transition-all ${mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
          >
            สมัครสมาชิก
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="text-xs font-bold text-slate-700">ชื่อ-นามสกุล</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700">อีเมล</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700">รหัสผ่าน</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
          >
            {loading ? "กำลังดำเนินการ..." : mode === "login" ? "เข้าสู่ระบบ" : "สร้างบัญชี"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleOAuth}
          className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
        >
          Continue with Google (OAuth Ready)
        </button>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
          <div className="font-bold text-slate-900">บัญชีทดสอบระบบ (Demo Credentials):</div>
          <div>Customer: <code>customer@piggypong.com</code> / <code>Customer1234!</code></div>
          <div>Admin: <code>admin@piggypong.com</code> / <code>Admin1234!</code></div>
        </div>
      </div>
    </div>
  );
}
