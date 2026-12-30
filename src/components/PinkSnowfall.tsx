"use client";

import React from "react";
import { usePathname } from "next/navigation";

const FLAKES = [
  { left: "4%", size: 6, duration: 11, delay: 0, opacity: 0.45 },
  { left: "10%", size: 4, duration: 14, delay: 2, opacity: 0.35 },
  { left: "16%", size: 7, duration: 12, delay: 4, opacity: 0.4 },
  { left: "22%", size: 5, duration: 15, delay: 1, opacity: 0.3 },
  { left: "29%", size: 6, duration: 10, delay: 3, opacity: 0.45 },
  { left: "36%", size: 4, duration: 13, delay: 5, opacity: 0.3 },
  { left: "43%", size: 7, duration: 11, delay: 1.5, opacity: 0.4 },
  { left: "51%", size: 5, duration: 14, delay: 0.5, opacity: 0.35 },
  { left: "58%", size: 6, duration: 12, delay: 3.5, opacity: 0.45 },
  { left: "65%", size: 4, duration: 16, delay: 2.5, opacity: 0.3 },
  { left: "72%", size: 7, duration: 11, delay: 4.5, opacity: 0.4 },
  { left: "79%", size: 5, duration: 13, delay: 0.8, opacity: 0.35 },
  { left: "86%", size: 6, duration: 12, delay: 2.2, opacity: 0.45 },
  { left: "93%", size: 4, duration: 15, delay: 3.8, opacity: 0.3 },
];

export function PinkSnowfall() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-30"
      aria-hidden="true"
    >
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="pink-snowflake absolute -top-4 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 blur-[0.3px]"
          style={{
            left: f.left,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
