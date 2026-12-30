"use client";

import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function MinimalPigIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M7 10L5 4L12 7.5" fill="currentColor" opacity="0.85" />
      <path d="M25 10L27 4L20 7.5" fill="currentColor" opacity="0.85" />
      <circle cx="16" cy="17" r="10.5" fill="currentColor" />
      <rect x="11" y="16" width="10" height="6.5" rx="3.25" fill="#FFFFFF" />
      <circle cx="14" cy="19.2" r="1" fill="currentColor" />
      <circle cx="18" cy="19.2" r="1" fill="currentColor" />
      <circle cx="12.2" cy="13" r="1.1" fill="#FFFFFF" />
      <circle cx="19.8" cy="13" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

export function PiggyLogo({ className = "", showText = true, size = "md" }: LogoProps) {
  const dimClass = size === "sm" ? "w-9 h-9" : size === "lg" ? "w-16 h-16" : "w-11 h-11";

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="relative">
        <div
          className={`${dimClass} rounded-full overflow-hidden ring-2 ring-pink-400 shadow-sm shrink-0 bg-pink-50`}
        >
          <img
            src="/images/shop-profile.jpg"
            alt="ARNON SHOP Profile"
            className="w-full h-full object-cover object-[50%_56%] scale-[2.1]"
          />
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white shadow flex items-center justify-center text-pink-500">
          <MinimalPigIcon className="w-3 h-3" />
        </span>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            ARNON <span className="text-pink-500">SHOP</span>
          </span>
          <span className="text-[9px] font-semibold tracking-[0.2em] text-pink-400 uppercase">
            Minimal Piggy Pong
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
        <div className="animate-bounce text-pink-500">
          <PiggyLogo showText={false} size="lg" />
        </div>
        <span className="absolute -bottom-1 w-8 h-1.5 bg-pink-200 rounded-full animate-pulse" />
      </div>
      <p className="text-sm font-medium text-pink-600/80">{text}</p>
    </div>
  );
}
