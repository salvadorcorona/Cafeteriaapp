import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { mxn, fechaCorta, iniciales, avatarClasses } from "@/lib/format";

const FILTROS = [
  { key: "todos", label: "Todos" },
  { key: "COMPRA", label: "Compras" },
  { key: "RECARGA", label: "Recargas" },
] as const;

export default async function MovimientosPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const session = await requireRole("ADMIN");
  const { tipo } = await searchParams;
  const filtro = tipo === "COMPRA" || tipo === "RECARGA" ? tipo : "todos";

  const movimientos = await prisma.transaction.findMany({
    where: filtro === "todos" ? {} : { type: filtro },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      student: { select: { name: true, studentNumber: true, avatarColor: true } },
      createdBy: { select: { name: true } },
      items: true,
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/admin/movimientos" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Movimientos 🧾</h1>
            <p className="mt-0.5 text-sm text-cacao/55">
              Últimos 100 movimientos de la cafetería.
            </p>
          </div>
          <div className="flex gap-2">
            {FILTROS.map((f) => (
              <Link
                key={f.key}
                href={f.key === "todos" ? "/admin/movimientos" : `/admin/movimientos?tipo=${f.key}`}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  filtro === f.key
                    ? "bg-cacao text-white"
                    : "bg-white text-cacao/60 ring-1 ring-cacao/10 hover:text-cacao"
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          {movimientos.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-4 rounded-2xl border border-cacao/8 bg-white px-5 py-4 shadow-sm"
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${avatarClasses(t.student.avatarColor)}`}
              >
                {iniciales(t.student.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  {t.student.name}{" "}
                  <span className="font-normal text-cacao/45">
                    #{t.student.studentNumber}
                  </span>
                </p>
                <p className="truncate text-xs text-cacao/55">
                  {t.type === "COMPRA"
                    ? t.items.map((i) => `${i.qty}× ${i.productName}`).join(", ")
                    : t.type === "RECARGA"
                      ? `Recarga ${t.method === "APP" ? "desde la app" : `en ${(t.method ?? "").toLowerCase()}`}`
                      : (t.note ?? "Ajuste")}
                  {t.createdBy ? ` · atendió ${t.createdBy.name}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    t.amountCents < 0 ? "text-cacao" : "text-emerald-600"
                  }`}
                >
                  {t.amountCents < 0 ? "−" : "+"}
                  {mxn(Math.abs(t.amountCents))}
                </p>
                <p className="text-xs text-cacao/45">{fechaCorta(t.createdAt)}</p>
              </div>
            </div>
          ))}
          {movimientos.length === 0 && (
            <p className="rounded-3xl border border-dashed border-cacao/15 p-10 text-center text-sm text-cacao/45">
              No hay movimientos con este filtro.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
