"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { mxn } from "@/lib/format";

export type CartItem = { productId: string; qty: number };

export type ChargeResult =
  | { ok: true; newBalanceCents: number; totalCents: number }
  | { ok: false; error: string };

function inicioDelDia(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function cobrar(
  studentId: string,
  cart: CartItem[]
): Promise<ChargeResult> {
  const session = await requireRole("ADMIN", "CAJERO");

  if (!cart.length) return { ok: false, error: "El carrito está vacío." };
  if (cart.some((i) => !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 99)) {
    return { ok: false, error: "Cantidad inválida en el carrito." };
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const student = await tx.student.findUnique({ where: { id: studentId } });
      if (!student || !student.active) {
        return { ok: false as const, error: "Alumno no encontrado o inactivo." };
      }

      const ids = cart.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: ids }, active: true },
      });
      if (products.length !== new Set(ids).size) {
        return { ok: false as const, error: "Hay productos no disponibles en el carrito." };
      }
      const byId = new Map(products.map((p) => [p.id, p]));

      const totalCents = cart.reduce(
        (sum, i) => sum + byId.get(i.productId)!.priceCents * i.qty,
        0
      );

      if (totalCents > student.balanceCents) {
        return {
          ok: false as const,
          error: `Saldo insuficiente: tiene ${mxn(student.balanceCents)} y la cuenta es ${mxn(totalCents)}.`,
        };
      }

      if (student.dailyLimitCents != null) {
        const hoy = await tx.transaction.aggregate({
          where: {
            studentId,
            type: "COMPRA",
            createdAt: { gte: inicioDelDia() },
          },
          _sum: { amountCents: true },
        });
        const gastadoHoy = Math.abs(hoy._sum.amountCents ?? 0);
        if (gastadoHoy + totalCents > student.dailyLimitCents) {
          const disponible = Math.max(student.dailyLimitCents - gastadoHoy, 0);
          return {
            ok: false as const,
            error: `Supera el límite diario de ${mxn(student.dailyLimitCents)} fijado por sus papás (hoy le quedan ${mxn(disponible)}).`,
          };
        }
      }

      const newBalanceCents = student.balanceCents - totalCents;

      await tx.transaction.create({
        data: {
          type: "COMPRA",
          amountCents: -totalCents,
          balanceAfterCents: newBalanceCents,
          studentId,
          createdById: session.id,
          items: {
            create: cart.map((i) => {
              const p = byId.get(i.productId)!;
              return {
                productId: p.id,
                productName: p.name,
                unitPriceCents: p.priceCents,
                qty: i.qty,
              };
            }),
          },
        },
      });

      await tx.student.update({
        where: { id: studentId },
        data: { balanceCents: newBalanceCents },
      });

      revalidatePath("/pos");
      revalidatePath("/admin");
      revalidatePath("/padres");

      return { ok: true as const, newBalanceCents, totalCents };
    });
  } catch {
    return { ok: false, error: "No se pudo procesar el cobro. Intenta de nuevo." };
  }
}
