"use client";

import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function PiggyLogo({ className = "", showText = true, size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 44 : 34;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Minimalist geometric pig + table tennis paddle mark */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="PIGGY PONG Logo"
      >
        {/* Paddle blade / pig silhouette */}
        <circle cx="22" cy="22" r="16" fill="#0F172A" />
        {/* Minimalist ears */}
        <path d="M10 13L7 5L16 9" fill="#0F172A" />
        <path d="M34 13L37 5L28 9" fill="#0F172A" />
        {/* Paddle handle */}
        <path
          d="M31 33L40 42C41.2 43.2 43.1 43.2 44.2 42C45.3 40.9 45.3 39 44.2 37.8L35 29"
          fill="#E11D48"
        />
        {/* Red rubber accent ring */}
        <circle cx="22" cy="22" r="13.5" stroke="#E11D48" strokeWidth="1.5" strokeOpacity="0.85" />
        {/* Minimalist snout */}
        <rect x="15" y="20" width="14" height="9" rx="4.5" fill="#FFFFFF" />
        <circle cx="19.5" cy="24.5" r="1.4" fill="#0F172A" />
        <circle cx="24.5" cy="24.5" r="1.4" fill="#0F172A" />
        {/* Focused eyes */}
        <circle cx="16.5" cy="15.5" r="1.6" fill="#FFFFFF" />
        <circle cx="27.5" cy="15.5" r="1.6" fill="#FFFFFF" />
        {/* Ping pong ball */}
        <circle cx="40" cy="12" r="4" fill="#E11D48" />
      </svg>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            PIGGY <span className="text-rose-600">PONG</span>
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
