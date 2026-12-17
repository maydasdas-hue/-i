export function formatTHB(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (Number.isNaN(num)) return "฿0";
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export const ORDER_STATUS_LABELS: Record<string, { label: string; th: string; color: string }> = {
  PENDING_PAYMENT: { label: "Pending Payment", th: "รอชำระเงิน", color: "bg-amber-100 text-amber-800" },
  PAYMENT_VERIFICATION: { label: "Payment Verification", th: "รอตรวจสอบสลิป", color: "bg-blue-100 text-blue-800" },
  PREPARING_ORDER: { label: "Preparing Order", th: "กำลังเตรียมสินค้า", color: "bg-indigo-100 text-indigo-800" },
  ASSEMBLING_RACKET: { label: "Assembling Racket", th: "กำลังประกอบไม้", color: "bg-purple-100 text-purple-800" },
  SHIPPING: { label: "Shipping", th: "กำลังจัดส่ง", color: "bg-cyan-100 text-cyan-800" },
  DELIVERED: { label: "Delivered", th: "จัดส่งสำเร็จ", color: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "Cancelled", th: "ยกเลิก", color: "bg-rose-100 text-rose-800" },
};
