"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { formatTHB } from "@/lib/format";
import { useCart } from "@/context/CartContext";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  totalStock?: number;
  avgRating?: number;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  variants?: { id: string; name: string; stock?: number }[];
  attributes?: {
    bladeSpeedClass?: string | null;
    playStyle?: string | null;
    speedRating?: number | null;
    spinRating?: number | null;
    controlRating?: number | null;
  } | null;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const inStock = (product.totalStock ?? 1) > 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock) return;
    const firstVar = product.variants?.[0];
    addItem({
      type: "PRODUCT",
      productId: product.id,
      variantId: firstVar?.id,
      title: product.name,
      subtitle: firstVar ? firstVar.name : product.brand.name,
      image: product.images[0] || "/images/products/blade-alc.svg",
      unitPrice: product.price,
      quantity: 1,
    });
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group bg-white border border-pink-100 rounded-2xl overflow-hidden hover:border-pink-300 hover:shadow-lg hover:shadow-pink-500/5 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-square bg-slate-50/80 overflow-hidden p-5">
        <img
          src={product.images[0] || "/images/products/blade-alc.svg"}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              ขายดี
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              มาใหม่
            </span>
          )}
        </div>
        {!inStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-zinc-900 text-white text-xs font-bold">
              สินค้าหมด
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-pink-500">
              {product.brand.name}
            </span>
            {product.attributes?.bladeSpeedClass && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700">
                {product.attributes.bladeSpeedClass}
              </span>
            )}
          </div>

          <h3 className="font-bold text-zinc-900 text-sm sm:text-base line-clamp-2 group-hover:text-pink-600 transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{product.category.name}</span>
            {product.avgRating ? (
              <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="text-zinc-700">{product.avgRating}</span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100 space-y-2.5">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-zinc-900">{formatTHB(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-zinc-400 line-through">
                {formatTHB(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-pink-500 disabled:bg-zinc-200 disabled:text-zinc-400 transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {inStock ? "เพิ่มลงตะกร้า" : "สินค้าหมด"}
          </button>
        </div>
      </div>
    </Link>
  );
}
