import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { PinkSnowfall } from "@/components/PinkSnowfall";
import { PinkMotionLines } from "@/components/PinkMotionLines";

export const metadata: Metadata = {
  title: "ARNON SHOP | Pro Table Tennis & Custom Racket Builder",
  description:
    "ร้านจำหน่ายไม้ปิงปอง ยางปิงปอง และอุปกรณ์เทเบิลเทนนิสระดับมืออาชีพ พร้อมระบบประกอบไม้ปิงปองอัจฉริยะ Custom Racket Builder",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="relative font-sans bg-[#FFF5F8] text-slate-900 min-h-screen flex flex-col">
        <CartProvider>
          <PinkMotionLines />
          <PinkSnowfall />
          <Navbar />
          <main className="flex-1 relative z-10">{children}</main>
          <Footer />
          <CookieConsent />
        </CartProvider>
      </body>
    </html>
  );
}
