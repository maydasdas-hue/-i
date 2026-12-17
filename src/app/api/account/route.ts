import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone } = await req.json();
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: name ? String(name).trim() : user.name,
      phone: phone !== undefined ? String(phone).trim() : user.phone,
    },
    select: { id: true, name: true, email: true, phone: true },
  });

  return NextResponse.json({ user: updated });
}
