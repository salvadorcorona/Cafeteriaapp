import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { mxn, fechaCorta, iniciales, avatarClasses } from "@/lib/format";
import { RecargaHijo, LimiteHijo } from "./acciones-hijo";

export default async function PadresPage() {
  const session = await requireRole("PADRE");

  const hijos = await prisma.student.findMany({
    where: { parentId: session.id, active: true },
    orderBy: { name: "asc" },
    include: {
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: true },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/padres" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-7">
        <h1 className="text-2xl font-bold">
          ¡Hola, {session.name.split(" ")[0]}! 👋
        </h1>
        <p className="mt-0.5 text-sm text-cacao/55">
          Aquí están los saldos y compras de{" "}
          {hijos.length === 1 ? "tu hijo" : "tus hijos"}.
        </p>

        {hijos.length === 0 && (
          <p className="mt-8 rounded-3xl border border-dashed border-cacao/15 p-10 text-center text-sm text-cacao/45">
            Tu cuenta aún no tiene alumnos vinculados. Pide en la cafetería de la
            escuela que vinculen a tus hijos con el correo{" "}
            <strong>{session.email}</strong>.
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {hijos.map((h) => (
            <section
              key={h.id}
              className="overflow-hidden rounded-3xl border border-cacao/8 bg-white shadow-sm"
            >
              {/* Encabezado con saldo */}
              <div className="bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl text-base font-bold ${avatarClasses(h.avatarColor)}`}
                  >
                    {iniciales(h.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold">{h.name}</p>
                    <p className="text-sm text-white/75">
                      #{h.studentNumber}
                      {h.grade ? ` · ${h.grade}` : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-sm font-medium text-white/75">
                  Saldo disponible
                </p>
                <p className="text-4xl font-bold tracking-tight">
                  {mxn(h.balanceCents)}
                </p>
                {h.dailyLimitCents != null && (
                  <p className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    🛡️ Límite diario: {mxn(h.dailyLimitCents)}
                  </p>
                )}
              </div>

              <div className="space-y-5 p-6">
                <RecargaHijo studentId={h.id} nombre={h.name.split(" ")[0]} />
                <LimiteHijo
                  studentId={h.id}
                  limiteActual={h.dailyLimitCents}
                />

                {/* Movimientos */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-cacao/50">
                    Últimos movimientos
                  </h3>
                  {h.transactions.length === 0 ? (
                    <p className="mt-3 text-sm text-cacao/45">
                      Todavía no hay movimientos.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-cacao/6">
                      {h.transactions.map((t) => (
                        <li key={t.id} className="flex items-center gap-3 py-2.5">
                          <span className="text-lg">
                            {t.type === "COMPRA" ? "🛒" : "💵"}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {t.type === "COMPRA"
                                ? t.items
                                    .map((i) => `${i.qty}× ${i.productName}`)
                                    .join(", ")
                                : `Recarga ${
                                    t.method === "APP"
                                      ? "desde la app"
                                      : `(${(t.method ?? "").toLowerCase()})`
                                  }`}
                            </p>
                            <p className="text-xs text-cacao/45">
                              {fechaCorta(t.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`text-sm font-bold ${
                              t.amountCents < 0 ? "text-cacao" : "text-emerald-600"
                            }`}
                          >
                            {t.amountCents < 0 ? "−" : "+"}
                            {mxn(Math.abs(t.amountCents))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
