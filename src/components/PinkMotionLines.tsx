"use client";

import React from "react";
import { usePathname } from "next/navigation";

const GLOW_HEXES = [
  { x: 120, y: 140, delay: "0s", duration: "6s", color: "#F472B6" },
  { x: 360, y: 280, delay: "1.5s", duration: "7s", color: "#FB7185" },
  { x: 640, y: 120, delay: "3s", duration: "5.5s", color: "#F9A8D4" },
  { x: 920, y: 340, delay: "0.8s", duration: "6.5s", color: "#F472B6" },
  { x: 1180, y: 180, delay: "2.2s", duration: "7.5s", color: "#FDBA74" },
  { x: 240, y: 580, delay: "2.8s", duration: "6s", color: "#F9A8D4" },
  { x: 540, y: 660, delay: "1s", duration: "7s", color: "#F472B6" },
  { x: 840, y: 600, delay: "3.6s", duration: "6.2s", color: "#FB7185" },
  { x: 1140, y: 680, delay: "0.4s", duration: "6.8s", color: "#F9A8D4" },
  { x: 1320, y: 460, delay: "2s", duration: "5.8s", color: "#F472B6" },
];

export function PinkMotionLines() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Repeating Hexagon Tile Pattern */}
          <pattern
            id="pinkHexGrid"
            width="104"
            height="90"
            patternUnits="userSpaceOnUse"
            className="pink-hex-drift"
          >
            <polygon
              points="26,2 78,2 102,45 78,88 26,88 2,45"
              fill="#FFFFFF"
              fillOpacity="0.35"
              stroke="#F9A8D4"
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
          </pattern>
        </defs>

        {/* Base subtle moving hexagon mesh */}
        <rect width="1440" height="900" fill="url(#pinkHexGrid)" />

        {/* Pulsing glowing hexagon tiles (inspired by 3D lit hex background) */}
        {GLOW_HEXES.map((h, idx) => (
          <g
            key={idx}
            transform={`translate(${h.x}, ${h.y})`}
            className="pink-hex-pulse"
            style={{
              animationDelay: h.delay,
              animationDuration: h.duration,
            }}
          >
            <polygon
              points="26,0 78,0 104,45 78,90 26,90 0,45"
              fill={h.color}
              fillOpacity="0.12"
              stroke={h.color}
              strokeOpacity="0.45"
              strokeWidth="2"
            />
          </g>
        ))}

        {/* Subtle static base guide arcs */}
        <path
          d="M-120 720 C 320 680, 480 420, 1560 120"
          stroke="#FBCFE8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <path
          d="M-120 780 C 380 710, 560 470, 1560 210"
          stroke="#BAE6FD"
          strokeOpacity="0.4"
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
