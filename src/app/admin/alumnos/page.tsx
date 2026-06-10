import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { AlumnosClient } from "./alumnos-client";

export default async function AlumnosPage() {
  const session = await requireRole("ADMIN");

  const students = await prisma.student.findMany({
    orderBy: [{ active: "desc" }, { studentNumber: "asc" }],
    include: { parent: { select: { email: true, name: true } } },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/admin/alumnos" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7">
        <AlumnosClient
          students={students.map((s) => ({
            id: s.id,
            studentNumber: s.studentNumber,
            name: s.name,
            grade: s.grade,
            avatarColor: s.avatarColor,
            balanceCents: s.balanceCents,
            dailyLimitCents: s.dailyLimitCents,
            active: s.active,
            parentEmail: s.parent?.email ?? null,
            parentName: s.parent?.name ?? null,
          }))}
        />
      </main>
    </div>
  );
}
