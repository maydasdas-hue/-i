"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Heart, ShoppingBag, Star, CheckCircle2, ArrowLeft, Minus, Plus } from "lucide-react";
import { formatTHB } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { PiggyMascotLoader } from "@/components/PiggyLogo";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

interface Variant {
  id: string;
  name: string;
  sku: string;
  priceDelta: number;
  stock: number;
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { id: string; name: string };
}

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  totalStock: number;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
  attributes?: {
    bladeSpeedClass?: string | null;
    plyCount?: number | null;
    bladeComposition?: string | null;
    playStyle?: string | null;
    rubberType?: string | null;
    spongeThickness?: string | null;
    spongeHardness?: string | null;
    speedRating?: number | null;
    spinRating?: number | null;
    controlRating?: number | null;
    weightGrams?: number | null;
  } | null;
  variants: Variant[];
  reviews: Review[];
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, user, showToast } = useCart();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [related, setRelated] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${slug}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.product) {
          setProduct(data.product);
          setSelectedVariant(data.product.variants?.[0] || null);
          setRelated(data.related || []);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <PiggyMascotLoader text="กำลังโหลดรายละเอียดสินค้า..." />;

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">ไม่พบสินค้าที่ต้องการ</h1>
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-rose-600">
          <ArrowLeft className="w-4 h-4" /> กลับไปหน้าร้านค้า
        </Link>
      </div>
    );
  }

  const activeStock = selectedVariant ? selectedVariant.stock : product.totalStock;
  const finalPrice = product.price + (selectedVariant?.priceDelta || 0);

  const handleAddToCart = () => {
    if (activeStock <= 0) return;
    addItem({
      type: "PRODUCT",
      productId: product.id,
      variantId: selectedVariant?.id,
      title: product.name,
      subtitle: selectedVariant ? selectedVariant.name : product.brand.name,
      image: product.images[0] || "/images/products/blade-alc.svg",
      unitPrice: finalPrice,
      quantity,
    });
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      showToast("กรุณาเข้าสู่ระบบเพื่อบันทึกรายการโปรด");
      return;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.ok) {
      const d = await res.json();
      setWishlisted(d.saved);
      showToast(d.saved ? "บันทึกใน Wishlist แล้ว" : "นำออกจาก Wishlist แล้ว");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, rating: reviewRating, comment: reviewComment }),
      });
      if (res.ok) {
        const d = await res.json();
        setProduct((prev) => (prev ? { ...prev, reviews: [d.review, ...prev.reviews] } : prev));
        setReviewComment("");
        showToast("ขอบคุณสำหรับรีวิวสินค้า!");
      } else {
        const err = await res.json();
        showToast(err.error || "ไม่สามารถส่งรีวิวได้");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const attrs = product.attributes;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div>
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> กลับไปยังแคตตาล็อก
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Image */}
          <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-3xl p-8 flex items-center justify-center aspect-square">
            <img
              src={product.images[0] || "/images/products/blade-alc.svg"}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Info */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600">
                <span>{product.brand.name}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">{product.category.name}</span>
              </div>
              <h1 className="text-3xl font-black text-slate-900 mt-2">{product.name}</h1>
              <div className="text-xs text-slate-400 mt-1">SKU: {selectedVariant?.sku || product.sku}</div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900">{formatTHB(finalPrice)}</span>
              {product.compareAtPrice && product.compareAtPrice > finalPrice && (
                <span className="text-lg text-slate-400 line-through">{formatTHB(product.compareAtPrice)}</span>
              )}
              <span
                className={`ml-auto px-3 py-1 rounded-full text-xs font-bold ${
                  activeStock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                }`}
              >
                {activeStock > 0 ? `มีสินค้าพร้อมส่ง (${activeStock})` : "สินค้าหมด"}
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  ตัวเลือก (Variant)
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedVariant?.id === v.id
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                      }`}
                    >
                      {v.name} {v.stock <= 0 ? "(หมด)" : ""}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center border border-slate-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:text-slate-900"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))}
                  className="p-3 text-slate-600 hover:text-slate-900"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-3.5 px-6 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                className={`p-3.5 rounded-xl border transition-colors ${
                  wishlisted ? "border-rose-600 bg-rose-50 text-rose-600" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
                title="Add to Wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? "fill-rose-600" : ""}`} />
              </button>
            </div>

            {/* Technical Specs */}
            {attrs && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  คุณสมบัติทางเทคนิค (Technical Specs)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  {attrs.bladeSpeedClass && (
                    <div><span className="text-slate-500">Speed Class:</span> <strong className="text-slate-900">{attrs.bladeSpeedClass}</strong></div>
                  )}
                  {attrs.bladeComposition && (
                    <div><span className="text-slate-500">โครงสร้าง:</span> <strong className="text-slate-900">{attrs.bladeComposition}</strong></div>
                  )}
                  {attrs.plyCount && (
                    <div><span className="text-slate-500">จำนวนชั้น:</span> <strong className="text-slate-900">{attrs.plyCount} Ply</strong></div>
                  )}
                  {attrs.playStyle && (
                    <div><span className="text-slate-500">สไตล์:</span> <strong className="text-slate-900">{attrs.playStyle}</strong></div>
                  )}
                  {attrs.rubberType && (
                    <div><span className="text-slate-500">หน้ายาง:</span> <strong className="text-slate-900">{attrs.rubberType}</strong></div>
                  )}
                  {attrs.spongeHardness && (
                    <div><span className="text-slate-500">ความแข็ง:</span> <strong className="text-slate-900">{attrs.spongeHardness}</strong></div>
                  )}
                  {attrs.weightGrams && (
                    <div><span className="text-slate-500">น้ำหนักเฉลี่ย:</span> <strong className="text-slate-900">{attrs.weightGrams}g</strong></div>
                  )}
                </div>

                {(attrs.speedRating || attrs.spinRating || attrs.controlRating) && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    {[
                      { label: "Speed", val: attrs.speedRating },
                      { label: "Spin", val: attrs.spinRating },
                      { label: "Control", val: attrs.controlRating },
                    ]
                      .filter((x) => x.val)
                      .map((bar) => (
                        <div key={bar.label} className="flex items-center gap-3 text-xs">
                          <span className="w-14 font-bold text-slate-700">{bar.label}</span>
                          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-rose-600 rounded-full" style={{ width: `${bar.val}%` }} />
                          </div>
                          <span className="w-8 text-right font-bold text-slate-900">{bar.val}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="border-t border-slate-200 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-xl font-black text-slate-900">รีวิวจากผู้ใช้งาน ({product.reviews.length})</h2>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="text-xs font-bold text-slate-700">ให้คะแนนสินค้านี้</div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star className={`w-5 h-5 ${star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="แชร์ประสบการณ์การใช้งานสินค้านี้..."
                className="w-full p-3 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
              >
                {submittingReview ? "กำลังบันทึก..." : "ส่งรีวิว"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-slate-500">
              <Link href="/login" className="text-rose-600 font-bold underline">เข้าสู่ระบบ</Link> เพื่อเขียนรีวิวสินค้านี้
            </p>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {product.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">ยังไม่มีรีวิวสำหรับสินค้านี้</p>
          ) : (
            product.reviews.map((r) => (
              <div key={r.id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {r.user.name}
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-600">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-slate-200 pt-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">สินค้าที่เกี่ยวข้อง</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
