"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function PinkMotionLines() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle static base guide arcs */}
        <path
          d="M-120 720 C 320 680, 480 420, 1560 120"
          stroke="#FCE7F3"
          strokeWidth="1.5"
        />
        <path
          d="M-120 780 C 380 710, 560 470, 1560 210"
          stroke="#FCE7F3"
          strokeWidth="1"
        />
        <path
          d="M-100 650 C 260 630, 440 360, 1540 40"
          stroke="#FCE7F3"
          strokeWidth="1"
        />

        {/* Soft looping flowing pink light-trail curves */}
        <path
          d="M-120 720 C 320 680, 480 420, 1560 120"
          stroke="#F9A8D4"
          strokeOpacity="0.32"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="pink-flow-line-1"
        />
        <path
          d="M-120 780 C 380 710, 560 470, 1560 210"
          stroke="#F472B6"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="pink-flow-line-2"
        />
        <path
          d="M-100 650 C 260 630, 440 360, 1540 40"
          stroke="#FBCFE8"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          className="pink-flow-line-3"
        />
        <path
          d="M-80 840 C 440 760, 680 540, 1580 320"
          stroke="#F9A8D4"
          strokeOpacity="0.24"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="pink-flow-line-2"
        />
      </svg>
    </div>
  );
}
