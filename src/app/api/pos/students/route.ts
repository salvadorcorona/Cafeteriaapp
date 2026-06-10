import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "CAJERO")) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q) return NextResponse.json({ students: [] });

  const students = await prisma.student.findMany({
    where: {
      active: true,
      OR: [{ studentNumber: { contains: q } }, { name: { contains: q } }],
    },
    orderBy: { studentNumber: "asc" },
    take: 8,
    select: {
      id: true,
      studentNumber: true,
      name: true,
      grade: true,
      avatarColor: true,
      balanceCents: true,
      dailyLimitCents: true,
    },
  });

  // Gastado hoy por alumno (para mostrar el límite diario restante en el POS)
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);
  const conLimite = students.filter((s) => s.dailyLimitCents != null);
  const gastosHoy = conLimite.length
    ? await prisma.transaction.groupBy({
        by: ["studentId"],
        where: {
          studentId: { in: conLimite.map((s) => s.id) },
          type: "COMPRA",
          createdAt: { gte: inicio },
        },
        _sum: { amountCents: true },
      })
    : [];
  const gastadoPorAlumno = new Map(
    gastosHoy.map((g) => [g.studentId, Math.abs(g._sum.amountCents ?? 0)])
  );

  return NextResponse.json({
    students: students.map((s) => ({
      ...s,
      spentTodayCents: gastadoPorAlumno.get(s.id) ?? 0,
    })),
  });
}
