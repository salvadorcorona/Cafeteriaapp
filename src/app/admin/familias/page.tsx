import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { mxn, iniciales } from "@/lib/format";
import { NuevaFamiliaForm } from "./nueva-familia-form";

export default async function FamiliasPage() {
  const session = await requireRole("ADMIN");

  const padres = await prisma.user.findMany({
    where: { role: "PADRE" },
    orderBy: { name: "asc" },
    include: {
      students: {
        select: { id: true, name: true, balanceCents: true, active: true },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/admin/familias" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <section>
            <h1 className="text-2xl font-bold">Familias 👨‍👩‍👧‍👦</h1>
            <p className="mt-0.5 text-sm text-cacao/55">
              Cuentas de papás y mamás para entrar al portal y recargar.
            </p>
            <div className="mt-5 space-y-3">
              {padres.map((p) => (
                <div
                  key={p.id}
                  className="rounded-3xl border border-cacao/8 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-100 text-sm font-bold text-brand-700">
                      {iniciales(p.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{p.name}</p>
                      <p className="text-sm text-cacao/55">{p.email}</p>
                    </div>
                  </div>
                  {p.students.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {p.students.map((s) => (
                        <li
                          key={s.id}
                          className="rounded-full bg-crema px-3.5 py-1.5 text-xs font-semibold"
                        >
                          {s.name} ·{" "}
                          <span className="text-emerald-600">
                            {mxn(s.balanceCents)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-cacao/40">
                      Sin alumnos vinculados — vincúlalos desde la pestaña Alumnos.
                    </p>
                  )}
                </div>
              ))}
              {padres.length === 0 && (
                <p className="rounded-3xl border border-dashed border-cacao/15 p-8 text-center text-sm text-cacao/45">
                  Aún no hay familias registradas.
                </p>
              )}
            </div>
          </section>

          <section className="h-fit rounded-3xl border border-cacao/8 bg-white p-6 shadow-sm lg:sticky lg:top-[84px]">
            <h2 className="text-lg font-bold">Nueva familia</h2>
            <p className="mt-0.5 text-sm text-cacao/55">
              Crea la cuenta y comparte el acceso con los papás.
            </p>
            <NuevaFamiliaForm />
          </section>
        </div>
      </main>
    </div>
  );
}
