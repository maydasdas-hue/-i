"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Wrench,
} from "lucide-react";
import { formatTHB } from "@/lib/format";
import { analyzeRacketCompatibility } from "@/lib/compatibility";
import { useCart } from "@/context/CartContext";
import { PiggyMascotLoader } from "@/components/PiggyLogo";

interface BuilderVariant {
  id: string;
  name: string;
  handleType?: string | null;
  color?: string | null;
  thickness?: string | null;
  priceDelta: number;
  stock: number;
}

interface BuilderProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  brand: { name: string; slug: string };
  attributes?: {
    bladeSpeedClass?: string | null;
    plyCount?: number | null;
    bladeComposition?: string | null;
    playStyle?: string | null;
    rubberType?: string | null;
    spongeHardness?: string | null;
    speedRating?: number | null;
    spinRating?: number | null;
    controlRating?: number | null;
  } | null;
  variants: BuilderVariant[];
}

const ASSEMBLY_SERVICES = [
  { id: "cut-glue", label: "บริการตัด-ติดยางด้วยกาวน้ำ ITTF มาตรฐานโปร", price: 0, defaultSelected: true },
  { id: "edge-tape", label: "ติดเทปกันขอบ PIGGY PONG Pro Edge Tape", price: 50, defaultSelected: true },
  { id: "blade-seal", label: "เคลือบหน้าไม้ป้องกันเสี้ยนไม้ (Blade Sealing)", price: 100, defaultSelected: false },
];

const STEPS = [
  { id: 1, title: "เลือกแผ่นไม้", sub: "Blade" },
  { id: 2, title: "ยางด้านแดง", sub: "Red Rubber" },
  { id: 3, title: "ยางด้านดำ", sub: "Black Rubber" },
  { id: 4, title: "บริการเสริม", sub: "Services" },
  { id: 5, title: "สรุป & เช็คสเปค", sub: "Summary" },
];

export default function CustomRacketBuilderPage() {
  const router = useRouter();
  const { addItem } = useCart();

  const [step, setStep] = useState(1);
  const [blades, setBlades] = useState<BuilderProduct[]>([]);
  const [rubbers, setRubbers] = useState<BuilderProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [speedFilter, setSpeedFilter] = useState("");
  const [styleFilter, setStyleFilter] = useState("");

  const [selectedBlade, setSelectedBlade] = useState<BuilderProduct | null>(null);
  const [selectedBladeVariant, setSelectedBladeVariant] = useState<BuilderVariant | null>(null);

  const [selectedRed, setSelectedRed] = useState<BuilderProduct | null>(null);
  const [selectedRedVariant, setSelectedRedVariant] = useState<BuilderVariant | null>(null);

  const [selectedBlack, setSelectedBlack] = useState<BuilderProduct | null>(null);
  const [selectedBlackVariant, setSelectedBlackVariant] = useState<BuilderVariant | null>(null);

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(["cut-glue", "edge-tape"]);
  const [customName, setCustomName] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/products?category=blades", { cache: "no-store" }),
      fetch("/api/products?category=rubbers", { cache: "no-store" }),
    ])
      .then(async ([bRes, rRes]) => {
        if (bRes.ok) {
          const bd = await bRes.json();
          setBlades(bd.products || []);
        }
        if (rRes.ok) {
          const rd = await rRes.json();
          setRubbers(rd.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredBlades = useMemo(() => {
    return blades.filter((b) => {
      const matchQ =
        !searchQuery ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.brand.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSpeed = !speedFilter || b.attributes?.bladeSpeedClass === speedFilter;
      return matchQ && matchSpeed;
    });
  }, [blades, searchQuery, speedFilter]);

  const filteredRubbers = useMemo(() => {
    return rubbers.filter((r) => {
      const matchQ =
        !searchQuery ||
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.brand.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStyle = !styleFilter || r.attributes?.playStyle === styleFilter;
      return matchQ && matchStyle;
    });
  }, [rubbers, searchQuery, styleFilter]);

  const activeServices = ASSEMBLY_SERVICES.filter((s) => selectedServiceIds.includes(s.id));
  const servicesPrice = activeServices.reduce((sum, s) => sum + s.price, 0);

  const bladePrice = selectedBlade ? selectedBlade.price + (selectedBladeVariant?.priceDelta || 0) : 0;
  const redPrice = selectedRed ? selectedRed.price + (selectedRedVariant?.priceDelta || 0) : 0;
  const blackPrice = selectedBlack ? selectedBlack.price + (selectedBlackVariant?.priceDelta || 0) : 0;
  const totalPrice = bladePrice + redPrice + blackPrice + servicesPrice;

  const compatibility = useMemo(() => {
    return analyzeRacketCompatibility(
      selectedBlade ? { name: selectedBlade.name, ...selectedBlade.attributes } : null,
      selectedRed ? { name: selectedRed.name, ...selectedRed.attributes } : null,
      selectedBlack ? { name: selectedBlack.name, ...selectedBlack.attributes } : null
    );
  }, [selectedBlade, selectedRed, selectedBlack]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectBlade = (blade: BuilderProduct) => {
    setSelectedBlade(blade);
    setSelectedBladeVariant(blade.variants[0] || null);
  };

  const handleSelectRubber = (side: "RED" | "BLACK", rubber: BuilderProduct) => {
    const matchingVars = rubber.variants.filter(
      (v) => v.color?.toUpperCase() === side || v.name.toUpperCase().includes(side)
    );
    const defaultVar = matchingVars[0] || rubber.variants[0] || null;
    if (side === "RED") {
      setSelectedRed(rubber);
      setSelectedRedVariant(defaultVar);
    } else {
      setSelectedBlack(rubber);
      setSelectedBlackVariant(defaultVar);
    }
  };

  const handleAddCustomRacket = () => {
    if (!selectedBlade || !selectedRed || !selectedBlack) return;
    const racketName = customName.trim() || `Custom: ${selectedBlade.name}`;
    addItem({
      type: "CUSTOM_RACKET",
      title: racketName,
      subtitle: `${selectedRed.name} / ${selectedBlack.name}`,
      image: selectedBlade.images[0] || "/images/products/blade-alc.svg",
      unitPrice: totalPrice,
      quantity: 1,
      customRacket: {
        name: racketName,
        bladeId: selectedBlade.id,
        bladeName: selectedBlade.name,
        bladeVariantId: selectedBladeVariant?.id,
        bladeVariantName: selectedBladeVariant?.name,
        redRubberId: selectedRed.id,
        redRubberName: selectedRed.name,
        redVariantId: selectedRedVariant?.id,
        redVariantName: selectedRedVariant?.name,
        blackRubberId: selectedBlack.id,
        blackRubberName: selectedBlack.name,
        blackVariantId: selectedBlackVariant?.id,
        blackVariantName: selectedBlackVariant?.name,
        services: activeServices.map((s) => ({ id: s.id, label: s.label, price: s.price })),
        compatibilityNote: [...compatibility.warnings, ...compatibility.recommendations].join(" "),
      },
    });
    router.push("/cart");
  };

  if (loading) return <PiggyMascotLoader text="กำลังเตรียมสตูดิโอประกอบไม้ปิงปอง..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-600">
            <Wrench className="w-3.5 h-3.5" /> Custom Racket Studio
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">ระบบประกอบไม้ปิงปอง Step-by-Step</h1>
          <p className="text-sm text-slate-500 mt-1">
            เลือกแผ่นไม้ ยางด้านแดง ยางด้านดำ และบริการเสริม พร้อมระบบเช็คความสมดุลแบบ Real-time
          </p>
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="py-6 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[640px] gap-2">
          {STEPS.map((s, idx) => {
            const isCurrent = step === s.id;
            const isDone =
              (s.id === 1 && !!selectedBlade) ||
              (s.id === 2 && !!selectedRed) ||
              (s.id === 3 && !!selectedBlack) ||
              (s.id === 4 && step > 4) ||
              step > s.id;

            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border text-left transition-all ${
                    isCurrent
                      ? "border-rose-600 bg-rose-50/70 shadow-sm"
                      : isDone
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? "bg-rose-600 text-white"
                        : isDone
                        ? "bg-white text-slate-900"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isDone && !isCurrent ? <Check className="w-4 h-4" /> : s.id}
                  </span>
                  <div>
                    <div className={`text-xs font-bold ${isCurrent ? "text-rose-600" : isDone ? "text-white" : "text-slate-700"}`}>
                      {s.title}
                    </div>
                    <div className={`text-[10px] ${isDone && !isCurrent ? "text-slate-300" : "text-slate-400"}`}>
                      {s.sub}
                    </div>
                  </div>
                </button>
                {idx < STEPS.length - 1 && <div className="h-px flex-1 bg-slate-200" />}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Content + Summary Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
        <div className="lg:col-span-8 space-y-6">
          {/* Search/Filter bar for steps 1-3 */}
          {step <= 3 && (
            <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหารุ่น หรือ แบรนด์..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500"
                />
              </div>
              {step === 1 ? (
                <select
                  value={speedFilter}
                  onChange={(e) => setSpeedFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                >
                  <option value="">ความเร็ว: ทั้งหมด</option>
                  {["OFF+", "OFF", "ALL+", "ALL"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              ) : (
                <select
                  value={styleFilter}
                  onChange={(e) => setStyleFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                >
                  <option value="">สไตล์ยาง: ทั้งหมด</option>
                  <option value="Offensive">Offensive</option>
                  <option value="Allround">Allround</option>
                  <option value="Defensive">Defensive</option>
                </select>
              )}
            </div>
          )}

          {/* STEP 1: BLADE */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-black text-slate-900">ขั้นตอนที่ 1: เลือกแผ่นไม้ (Blade)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredBlades.map((b) => {
                  const isSelected = selectedBlade?.id === b.id;
                  return (
                    <div
                      key={b.id}
                      onClick={() => handleSelectBlade(b)}
                      className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex gap-4 ${
                        isSelected ? "border-rose-600 bg-rose-50/30 shadow-md" : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <img src={b.images[0]} alt={b.name} className="w-20 h-20 object-contain bg-slate-50 rounded-xl p-2 shrink-0" />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase text-rose-600">{b.brand.name}</span>
                          {b.attributes?.bladeSpeedClass && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                              {b.attributes.bladeSpeedClass}
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-sm text-slate-900 truncate">{b.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {b.attributes?.bladeComposition} · {b.attributes?.plyCount} Ply · SPD {b.attributes?.speedRating} / CTRL {b.attributes?.controlRating}
                        </div>
                        <div className="text-base font-black text-slate-900">{formatTHB(b.price)}</div>
                        {isSelected && b.variants.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {b.variants.map((v) => (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => setSelectedBladeVariant(v)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                  selectedBladeVariant?.id === v.id
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-700 border-slate-200"
                                }`}
                              >
                                {v.handleType || v.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2 & 3: RED / BLACK RUBBER */}
          {(step === 2 || step === 3) && (() => {
            const isRed = step === 2;
            const currentSelected = isRed ? selectedRed : selectedBlack;
            const currentVar = isRed ? selectedRedVariant : selectedBlackVariant;
            const sideColor = isRed ? "RED" : "BLACK";

            return (
              <div className="space-y-4">
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <span className={`w-4 h-4 rounded-full ${isRed ? "bg-rose-600" : "bg-slate-900"}`} />
                  {isRed ? "ขั้นตอนที่ 2: เลือกยางด้านแดง (Red Rubber)" : "ขั้นตอนที่ 3: เลือกยางด้านดำ (Black Rubber)"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredRubbers.map((r) => {
                    const isSelected = currentSelected?.id === r.id;
                    const sideVariants = r.variants.filter(
                      (v) => v.color?.toUpperCase() === sideColor || v.name.toUpperCase().includes(sideColor)
                    );
                    const displayVariants = sideVariants.length > 0 ? sideVariants : r.variants;

                    return (
                      <div
                        key={r.id}
                        onClick={() => handleSelectRubber(sideColor, r)}
                        className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex gap-4 ${
                          isSelected ? "border-rose-600 bg-rose-50/30 shadow-md" : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <img src={r.images[0]} alt={r.name} className="w-20 h-20 object-contain bg-slate-50 rounded-xl p-2 shrink-0" />
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase text-rose-600">{r.brand.name}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {r.attributes?.rubberType}
                            </span>
                          </div>
                          <div className="font-bold text-sm text-slate-900 truncate">{r.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.attributes?.spongeHardness} · SPD {r.attributes?.speedRating} / SPN {r.attributes?.spinRating}
                          </div>
                          <div className="text-base font-black text-slate-900">{formatTHB(r.price)}</div>
                          {isSelected && displayVariants.length > 0 && (
                            <div className="pt-2 flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                              {displayVariants.map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => (isRed ? setSelectedRedVariant(v) : setSelectedBlackVariant(v))}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                                    currentVar?.id === v.id
                                      ? "bg-slate-900 text-white border-slate-900"
                                      : "bg-white text-slate-700 border-slate-200"
                                  }`}
                                >
                                  {v.thickness || v.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* STEP 4: SERVICES */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-xl font-black text-slate-900">ขั้นตอนที่ 4: เลือกบริการเสริม (Assembly Services)</h2>
              <div className="space-y-3">
                {ASSEMBLY_SERVICES.map((srv) => {
                  const checked = selectedServiceIds.includes(srv.id);
                  return (
                    <label
                      key={srv.id}
                      className={`flex items-center justify-between p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                        checked ? "border-rose-600 bg-rose-50/30" : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleService(srv.id)}
                          className="w-5 h-5 accent-rose-600 rounded"
                        />
                        <span className="font-bold text-sm text-slate-900">{srv.label}</span>
                      </div>
                      <span className="font-black text-sm text-slate-900">
                        {srv.price === 0 ? "ฟรี" : formatTHB(srv.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: SUMMARY & COMPATIBILITY */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-black text-slate-900">ขั้นตอนที่ 5: สรุปการประกอบไม้และวิเคราะห์ความเข้ากันได้</h2>

              {/* Visual Preview */}
              <div className="grid grid-cols-3 gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Blade</div>
                  <img
                    src={selectedBlade?.images[0] || "/images/products/blade-alc.svg"}
                    alt="Blade"
                    className="w-24 h-24 mx-auto object-contain"
                  />
                  <div className="text-xs font-bold text-slate-900">{selectedBlade?.name || "ยังไม่เลือก"}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-rose-600">Red Side</div>
                  <img
                    src={selectedRed?.images[0] || "/images/products/rubber-red.svg"}
                    alt="Red Rubber"
                    className="w-24 h-24 mx-auto object-contain"
                  />
                  <div className="text-xs font-bold text-slate-900">{selectedRed?.name || "ยังไม่เลือก"}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase text-slate-900">Black Side</div>
                  <img
                    src={selectedBlack?.images[0] || "/images/products/rubber-black.svg"}
                    alt="Black Rubber"
                    className="w-24 h-24 mx-auto object-contain"
                  />
                  <div className="text-xs font-bold text-slate-900">{selectedBlack?.name || "ยังไม่เลือก"}</div>
                </div>
              </div>

              {/* Compatibility Analysis Card */}
              <div
                className={`p-6 rounded-2xl border space-y-4 ${
                  compatibility.status === "OPTIMAL"
                    ? "bg-emerald-50/70 border-emerald-200"
                    : compatibility.status === "WARNING"
                    ? "bg-amber-50/70 border-amber-200"
                    : "bg-rose-50/70 border-rose-200"
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 font-black text-sm text-slate-900">
                    {compatibility.status === "OPTIMAL" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                    )}
                    Compatibility Check: {compatibility.overallStyle}
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-slate-200">
                    SPD {compatibility.speedScore} · SPN {compatibility.spinScore} · CTRL {compatibility.controlScore}
                  </span>
                </div>

                {compatibility.warnings.map((w, i) => (
                  <p key={i} className="text-xs font-semibold text-amber-900 bg-white/80 p-3 rounded-xl">
                    ⚠ {w}
                  </p>
                ))}
                {compatibility.recommendations.map((rec, i) => (
                  <p key={i} className="text-xs text-slate-700 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" /> {rec}
                  </p>
                ))}
              </div>

              {/* Custom Name */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">ตั้งชื่อไม้ของคุณ (ไม่บังคับ)</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={selectedBlade ? `Custom: ${selectedBlade.name}` : "My Pro Setup"}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 disabled:opacity-40 inline-flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" /> ย้อนกลับ
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(5, s + 1))}
                className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                ถัดไป <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!selectedBlade || !selectedRed || !selectedBlack}
                onClick={handleAddCustomRacket}
                className="px-7 py-3 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 disabled:bg-slate-300 inline-flex items-center gap-2 shadow-lg shadow-rose-600/20"
              >
                <ShoppingBag className="w-4 h-4" /> Add Custom Racket to Cart
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 bg-slate-900 text-white rounded-3xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-black text-base">สรุปรายการไม้ประกอบ</h3>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-600">Real-time</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="text-slate-400">1. Blade</div>
                  <div className="font-bold text-white">
                    {selectedBlade ? `${selectedBlade.name} (${selectedBladeVariant?.handleType || selectedBladeVariant?.name || "FL"})` : "— ยังไม่เลือก —"}
                  </div>
                </div>
                <span className="font-bold">{formatTHB(bladePrice)}</span>
              </div>

              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="text-rose-400">2. Red Rubber</div>
                  <div className="font-bold text-white">
                    {selectedRed ? `${selectedRed.name} (${selectedRedVariant?.thickness || selectedRedVariant?.name || ""})` : "— ยังไม่เลือก —"}
                  </div>
                </div>
                <span className="font-bold">{formatTHB(redPrice)}</span>
              </div>

              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="text-slate-300">3. Black Rubber</div>
                  <div className="font-bold text-white">
                    {selectedBlack ? `${selectedBlack.name} (${selectedBlackVariant?.thickness || selectedBlackVariant?.name || ""})` : "— ยังไม่เลือก —"}
                  </div>
                </div>
                <span className="font-bold">{formatTHB(blackPrice)}</span>
              </div>

              <div className="flex justify-between items-start gap-2 pt-2 border-t border-slate-800">
                <div>
                  <div className="text-slate-400">4. บริการเสริม ({activeServices.length})</div>
                </div>
                <span className="font-bold">{servicesPrice === 0 ? "ฟรี" : formatTHB(servicesPrice)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-300">ราคารวมทั้งหมด</span>
              <span className="text-2xl font-black text-rose-400">{formatTHB(totalPrice)}</span>
            </div>

            <button
              type="button"
              disabled={!selectedBlade || !selectedRed || !selectedBlack}
              onClick={handleAddCustomRacket}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Add Custom Racket to Cart
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
