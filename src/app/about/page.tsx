import React from "react";
import Link from "next/link";
import { ShieldCheck, Award, Wrench, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <section className="space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-rose-600">About PIGGY PONG</span>
        <h1 className="text-4xl font-black text-slate-900">
          ยกระดับเกมเทเบิลเทนนิสของคุณด้วยอุปกรณ์ระดับโปร
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          PIGGY PONG ก่อตั้งขึ้นเพื่อนักกีฬาและผู้ที่หลงใหลในกีฬาเทเบิลเทนนิส เราคัดสรรไม้ปิงปอง ยางปิงปอง และอุปกรณ์แข่งขันลิขสิทธิ์แท้จากแบรนด์ชั้นนำระดับโลก พร้อมบริการให้คำปรึกษาและประกอบไม้แบบมืออาชีพ
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <Award className="w-6 h-6 text-rose-600" />
          <h3 className="font-bold text-slate-900">Authentic Pro Gear</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            สินค้าทุกชิ้นรับประกันของแท้ 100% จากผู้ผลิตโดยตรง ทั้ง Butterfly, Stiga, Victas, Donic, Xiom, Yasaka และ DHS
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <Wrench className="w-6 h-6 text-rose-600" />
          <h3 className="font-bold text-slate-900">Precision Assembly</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            บริการประกอบไม้ด้วยกาวน้ำมาตรฐาน ITTF ตัดยางเรียบเนียนพร้อมเทปกันขอบก่อนจัดส่ง
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <ShieldCheck className="w-6 h-6 text-rose-600" />
          <h3 className="font-bold text-slate-900">PDPA &amp; Security</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            ข้อมูลลูกค้าและรหัสผ่านถูกเข้ารหัสด้วยมาตรฐานความปลอดภัยสูงและปฏิบัติตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล
          </p>
        </div>
      </section>

      <section id="pdpa" className="p-8 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
        <h2 className="text-xl font-black text-slate-900">นโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          PIGGY PONG เก็บรวบรวมข้อมูลที่จำเป็นสำหรับการสั่งซื้อ การจัดส่งสินค้า และการให้บริการบัญชีสมาชิกเท่านั้น ข้อมูลรหัสผ่านถูกเข้ารหัสทางเดียว (bcrypt) และไม่มีการเปิดเผยข้อมูลแก่บุคคลภายนอกโดยไม่ได้รับความยินยอม
        </p>
        <div className="pt-2">
          <Link href="/custom-racket" className="inline-flex items-center gap-2 text-sm font-bold text-rose-600">
            ลองใช้ Custom Racket Builder <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
