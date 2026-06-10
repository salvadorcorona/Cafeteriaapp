"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import type { ActionState } from "@/lib/actions/admin";

// Recarga simulada desde el portal de papás (sin pasarela de pago real todavía).
export async function recargaSimulada(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireRole("PADRE");

  const studentId = String(formData.get("studentId") ?? "");
  const amountRaw = Number(String(formData.get("amount") ?? "").replace(/[$,\s]/g, ""));
  if (!Number.isFinite(amountRaw) || amountRaw <= 0) {
    return { error: "Escribe un monto válido." };
  }
  const amountCents = Math.round(amountRaw * 100);
  if (amountCents > 200000) return { error: "El monto máximo por recarga es $2,000.00." };

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student || student.parentId !== session.id) {
    return { error: "Alumno no válido." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const s = await tx.student.findUniqueOrThrow({ where: { id: studentId } });
      const newBalance = s.balanceCents + amountCents;
      await tx.transaction.create({
        data: {
          type: "RECARGA",
          method: "APP",
          amountCents,
          balanceAfterCents: newBalance,
          note: "Recarga desde la app (demo)",
          studentId,
          createdById: session.id,
        },
      });
      await tx.student.update({
        where: { id: studentId },
        data: { balanceCents: newBalance },
      });
    });
  } catch {
    return { error: "No se pudo procesar la recarga." };
  }

  revalidatePath("/padres");
  revalidatePath("/pos");
  revalidatePath("/admin");
  return { success: "¡Recarga aplicada! (modo demostración, sin cargo real)" };
}

export async function fijarLimiteDiario(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireRole("PADRE");

  const studentId = String(formData.get("studentId") ?? "");
  const raw = String(formData.get("dailyLimit") ?? "").trim();

  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student || student.parentId !== session.id) {
    return { error: "Alumno no válido." };
  }

  let dailyLimitCents: number | null = null;
  if (raw) {
    const n = Number(raw.replace(/[$,\s]/g, ""));
    if (!Number.isFinite(n) || n <= 0) return { error: "Escribe un límite válido o déjalo vacío." };
    dailyLimitCents = Math.round(n * 100);
  }

  await prisma.student.update({ where: { id: studentId }, data: { dailyLimitCents } });

  revalidatePath("/padres");
  return {
    success: dailyLimitCents
      ? "Límite diario actualizado."
      : "Límite diario eliminado.",
  };
}
