import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";

export const metadata: Metadata = {
  title: "PIGGY PONG | Pro Table Tennis & Custom Racket Builder",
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
      <body className="font-sans bg-white text-slate-900 min-h-screen flex flex-col">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieConsent />
        </CartProvider>
      </body>
    </html>
  );
}
