"use client";

import React from "react";
import { usePathname } from "next/navigation";

const FLAKES = [
  { left: "4%", size: 22, duration: 14, delay: 0, opacity: 0.45 },
  { left: "11%", size: 16, duration: 17, delay: 2, opacity: 0.35 },
  { left: "18%", size: 26, duration: 15, delay: 4, opacity: 0.4 },
  { left: "26%", size: 18, duration: 18, delay: 1, opacity: 0.3 },
  { left: "34%", size: 24, duration: 13, delay: 3, opacity: 0.45 },
  { left: "42%", size: 16, duration: 16, delay: 5, opacity: 0.32 },
  { left: "50%", size: 25, duration: 14, delay: 1.5, opacity: 0.4 },
  { left: "58%", size: 18, duration: 17, delay: 0.5, opacity: 0.35 },
  { left: "66%", size: 22, duration: 15, delay: 3.5, opacity: 0.42 },
  { left: "74%", size: 15, duration: 19, delay: 2.5, opacity: 0.3 },
  { left: "82%", size: 26, duration: 14, delay: 4.5, opacity: 0.4 },
  { left: "89%", size: 18, duration: 16, delay: 0.8, opacity: 0.35 },
  { left: "95%", size: 20, duration: 15, delay: 2.2, opacity: 0.4 },
];

function CrystalSnowflakeSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 32 32)`}>
            <line x1="32" y1="32" x2="32" y2="5" />
            <polyline points="26,13 32,7 38,13" />
            <polyline points="24,21 32,14 40,21" />
            <polyline points="27,26 32,22 37,26" />
          </g>
        ))}
      </g>
      <circle cx="32" cy="32" r="3" fill="currentColor" />
    </svg>
  );
}

export function PinkSnowfall() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="pink-snowflake absolute -top-10 text-pink-300"
          style={{
            left: f.left,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <CrystalSnowflakeSvg size={f.size} />
        </span>
      ))}
    </div>
  );
}
