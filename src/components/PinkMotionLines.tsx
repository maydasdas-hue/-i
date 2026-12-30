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
          stroke="#FBCFE8"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <path
          d="M-120 780 C 380 710, 560 470, 1560 210"
          stroke="#BAE6FD"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M-100 650 C 260 630, 440 360, 1540 40"
          stroke="#FBCFE8"
          strokeOpacity="0.5"
          strokeWidth="1"
        />

        {/* Soft looping flowing light-trail curves */}
        <path
          d="M-120 720 C 320 680, 480 420, 1560 120"
          stroke="#F472B6"
          strokeOpacity="0.38"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="pink-flow-line-1"
        />
        <path
          d="M-120 780 C 380 710, 560 470, 1560 210"
          stroke="#38BDF8"
          strokeOpacity="0.28"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="pink-flow-line-2"
        />
        <path
          d="M-100 650 C 260 630, 440 360, 1540 40"
          stroke="#FB7185"
          strokeOpacity="0.35"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="pink-flow-line-3"
        />
        <path
          d="M-80 840 C 440 760, 680 540, 1580 320"
          stroke="#C084FC"
          strokeOpacity="0.25"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="pink-flow-line-2"
        />
      </svg>
    </div>
  );
}
