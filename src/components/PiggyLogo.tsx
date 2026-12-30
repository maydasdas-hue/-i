"use client";

import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function PiggyLogo({ className = "", showText = true, size = "md" }: LogoProps) {
  const dimClass = size === "sm" ? "w-9 h-9" : size === "lg" ? "w-16 h-16" : "w-11 h-11";

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${dimClass} rounded-full overflow-hidden ring-2 ring-rose-600/85 shadow-sm shrink-0 bg-slate-100`}
      >
        <img
          src="/images/shop-profile.jpg"
          alt="ARNON SHOP Profile"
          className="w-full h-full object-cover object-[50%_56%] scale-[2.1]"
        />
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            ARNON <span className="text-rose-600">SHOP</span>
          </span>
          <span className="text-[9px] font-semibold tracking-[0.22em] text-slate-400 uppercase">
            Pro Table Tennis
          </span>
        </div>
      )}
    </div>
  );
}

export function PiggyMascotLoader({ text = "กำลังโหลดข้อมูล..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="relative flex items-center justify-center">
        <div className="animate-bounce">
          <PiggyLogo showText={false} size="lg" />
        </div>
        <span className="absolute -bottom-1 w-8 h-1.5 bg-slate-200 rounded-full animate-pulse" />
      </div>
      <p className="text-sm font-medium text-slate-500">{text}</p>
    </div>
  );
}
