"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CustomRacketPayload {
  name: string;
  bladeId: string;
  bladeName: string;
  bladeVariantId?: string;
  bladeVariantName?: string;
  redRubberId: string;
  redRubberName: string;
  redVariantId?: string;
  redVariantName?: string;
  blackRubberId: string;
  blackRubberName: string;
  blackVariantId?: string;
  blackVariantName?: string;
  services: { id: string; label: string; price: number }[];
  compatibilityNote?: string;
}

export interface CartItem {
  key: string; // unique key (productId+variantId or custom-timestamp)
  type: "PRODUCT" | "CUSTOM_RACKET";
  productId?: string;
  variantId?: string;
  title: string;
  subtitle?: string;
  image: string;
  unitPrice: number;
  quantity: number;
  customRacket?: CustomRacketPayload;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  addItem: (item: Omit<CartItem, "key">, keyOverride?: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "piggypong_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const refreshUser = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      // ignore
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
    refreshUser();
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<CartItem, "key">, keyOverride?: string) => {
    const key =
      keyOverride ||
      (item.type === "CUSTOM_RACKET"
        ? `custom-${Date.now()}`
        : `${item.productId}-${item.variantId || "default"}`);

    setItems((prev) => {
      const idx = prev.findIndex((x) => x.key === key);
      if (idx >= 0 && item.type === "PRODUCT") {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        return next;
      }
      return [...prev, { ...item, key }];
    });
    showToast(`เพิ่ม "${item.title}" ลงในตะกร้าแล้ว`);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) => prev.map((x) => (x.key === key ? { ...x, quantity } : x)));
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((x) => x.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((s, x) => s + x.quantity, 0);
  const subtotal = items.reduce((s, x) => s + x.unitPrice * x.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        user,
        authLoading,
        refreshUser,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 text-sm font-medium flex items-center gap-2.5 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
