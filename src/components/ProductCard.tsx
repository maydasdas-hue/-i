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
      className="group bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
    >
      <div className="relative aspect-square bg-[#F7F8FA] overflow-hidden p-4">
        <img
          src={product.images[0] || "/images/products/blade-alc.svg"}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#1877F2] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              Best Seller
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
              New
            </span>
          )}
        </div>
        {!inStock && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
              สินค้าหมด
            </span>
          </div>
        )}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1877F2]">
              {product.brand.name}
            </span>
            {product.attributes?.bladeSpeedClass && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F0F2F5] text-[#050505]">
                {product.attributes.bladeSpeedClass}
              </span>
            )}
          </div>
          <h3 className="font-bold text-[#050505] text-sm line-clamp-2 group-hover:text-[#1877F2] transition-colors">
            {product.name}
          </h3>
          {product.avgRating ? (
            <div className="flex items-center gap-1 mt-1 text-xs text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="font-semibold text-[#65676B]">{product.avgRating}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <div className="text-base font-extrabold text-[#050505]">{formatTHB(product.price)}</div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="text-xs text-[#65676B] line-through">
                {formatTHB(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="px-3 py-2 rounded-lg bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white disabled:bg-slate-100 disabled:text-slate-400 transition-colors inline-flex items-center gap-1.5 text-xs font-bold"
            title="เพิ่มลงตะกร้า"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>ใส่ตะกร้า</span>
          </button>
        </div>
      </div>
    </Link>
  );
}
