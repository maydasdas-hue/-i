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
      className="group bg-white border border-pink-100/80 rounded-2xl overflow-hidden hover:border-pink-300 hover:shadow-lg hover:shadow-pink-500/5 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-square bg-pink-50/35 overflow-hidden p-4">
        <img
          src={product.images[0] || "/images/products/blade-alc.svg"}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-bold uppercase tracking-wider">
              Best Seller
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
              New Arrival
            </span>
          )}
        </div>
        {!inStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
              สินค้าหมด
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-pink-500">
              {product.brand.name}
            </span>
            {product.attributes?.bladeSpeedClass && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {product.attributes.bladeSpeedClass}
              </span>
            )}
          </div>
          <h3 className="font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-pink-600 transition-colors">
            {product.name}
          </h3>
          {product.avgRating ? (
            <div className="flex items-center gap-1 mt-1.5 text-xs text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="font-semibold text-slate-700">{product.avgRating}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <div className="text-base font-extrabold text-slate-900">{formatTHB(product.price)}</div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="text-xs text-slate-400 line-through">
                {formatTHB(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="p-2.5 rounded-xl bg-slate-900 text-white hover:bg-pink-500 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
            title="เพิ่มลงตะกร้า"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}
