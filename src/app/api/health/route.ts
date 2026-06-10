import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Endpoint de salud: confirma que la app puede hablar con la base de datos.
export async function GET() {
  try {
    const products = await prisma.product.count();
    return NextResponse.json({ ok: true, products });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "error" },
      { status: 500 }
    );
  }
}
