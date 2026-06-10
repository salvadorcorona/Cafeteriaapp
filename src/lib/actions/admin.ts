"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export type ActionState = { error?: string; success?: string };

function centsFrom(value: FormDataEntryValue | null): number | null {
  const n = Number(String(value ?? "").replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

// ---------- Productos ----------

export async function guardarProducto(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim() || "Comida";
  const emoji = String(formData.get("emoji") ?? "").trim() || "🍽️";
  const priceCents = centsFrom(formData.get("price"));

  if (!name) return { error: "El producto necesita un nombre." };
  if (priceCents == null || priceCents === 0)
    return { error: "Escribe un precio válido." };

  const data = { name, category, emoji, priceCents };
  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    await prisma.product.create({ data });
  }

  revalidatePath("/admin/productos");
  revalidatePath("/pos");
  return { success: id ? "Producto actualizado." : "Producto agregado." };
}

export async function alternarProducto(id: string) {
  await requireRole("ADMIN");
  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { active: !p.active } });
  revalidatePath("/admin/productos");
  revalidatePath("/pos");
}

// ---------- Alumnos ----------

export async function guardarAlumno(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  const studentNumber = String(formData.get("studentNumber") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim() || null;
  const parentEmail = String(formData.get("parentEmail") ?? "")
    .trim()
    .toLowerCase();
  const avatarColor = String(formData.get("avatarColor") ?? "amber");
  const limitRaw = String(formData.get("dailyLimit") ?? "").trim();
  const dailyLimitCents = limitRaw ? centsFrom(limitRaw) : null;

  if (!studentNumber) return { error: "El número de alumno es obligatorio." };
  if (!name) return { error: "El nombre del alumno es obligatorio." };

  const dup = await prisma.student.findUnique({ where: { studentNumber } });
  if (dup && dup.id !== id) {
    return { error: `El número ${studentNumber} ya pertenece a ${dup.name}.` };
  }

  let parentId: string | null = null;
  if (parentEmail) {
    const parent = await prisma.user.findUnique({ where: { email: parentEmail } });
    if (!parent || parent.role !== "PADRE") {
      return { error: `No hay una cuenta de papá/mamá con el correo ${parentEmail}. Créala primero en Familias.` };
    }
    parentId = parent.id;
  }

  const data = { studentNumber, name, grade, avatarColor, dailyLimitCents, parentId };
  if (id) {
    await prisma.student.update({ where: { id }, data });
  } else {
    await prisma.student.create({ data });
  }

  revalidatePath("/admin/alumnos");
  revalidatePath("/pos");
  return { success: id ? "Alumno actualizado." : "Alumno registrado." };
}

export async function alternarAlumno(id: string) {
  await requireRole("ADMIN");
  const s = await prisma.student.findUnique({ where: { id } });
  if (!s) return;
  await prisma.student.update({ where: { id }, data: { active: !s.active } });
  revalidatePath("/admin/alumnos");
  revalidatePath("/pos");
}

// ---------- Recargas y ajustes ----------

export async function registrarRecarga(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireRole("ADMIN", "CAJERO");

  const studentId = String(formData.get("studentId") ?? "");
  const method = String(formData.get("method") ?? "EFECTIVO");
  const note = String(formData.get("note") ?? "").trim() || null;
  const amountCents = centsFrom(formData.get("amount"));

  if (!studentId) return { error: "Selecciona un alumno." };
  if (amountCents == null || amountCents === 0)
    return { error: "Escribe un monto válido." };
  if (amountCents > 500000) return { error: "El monto máximo por recarga es $5,000.00." };

  try {
    await prisma.$transaction(async (tx) => {
      const student = await tx.student.findUniqueOrThrow({ where: { id: studentId } });
      const newBalance = student.balanceCents + amountCents;
      await tx.transaction.create({
        data: {
          type: "RECARGA",
          method,
          amountCents,
          balanceAfterCents: newBalance,
          note,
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
    return { error: "No se pudo registrar la recarga." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/alumnos");
  revalidatePath("/pos");
  revalidatePath("/padres");
  return { success: "Recarga registrada." };
}

// ---------- Familias (cuentas de padres) ----------

export async function crearPadre(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireRole("ADMIN");

  const bcrypt = (await import("bcryptjs")).default;
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name) return { error: "Escribe el nombre del papá o mamá." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Escribe un correo válido." };
  if (password.length < 6)
    return { error: "La contraseña debe tener al menos 6 caracteres." };

  const dup = await prisma.user.findUnique({ where: { email } });
  if (dup) return { error: "Ya existe una cuenta con ese correo." };

  await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10), role: "PADRE" },
  });

  revalidatePath("/admin/familias");
  return { success: `Cuenta creada para ${name}.` };
}
