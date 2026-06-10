import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { mxn, fechaCorta, fechaLarga, iniciales, avatarClasses } from "@/lib/format";

export default async function AdminDashboard() {
  const session = await requireRole("ADMIN");

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const hace7 = new Date();
  hace7.setDate(hace7.getDate() - 7);

  const [ventasHoy, recargasHoy, saldoTotal, alumnosActivos, itemsSemana, ultimos] =
    await Promise.all([
      prisma.transaction.aggregate({
        where: { type: "COMPRA", createdAt: { gte: hoy } },
        _sum: { amountCents: true },
        _count: true,
      }),
      prisma.transaction.aggregate({
        where: { type: "RECARGA", createdAt: { gte: hoy } },
        _sum: { amountCents: true },
        _count: true,
      }),
      prisma.student.aggregate({
        where: { active: true },
        _sum: { balanceCents: true },
      }),
      prisma.student.count({ where: { active: true } }),
      prisma.transactionItem.findMany({
        where: { transaction: { createdAt: { gte: hace7 }, type: "COMPRA" } },
        select: { productName: true, qty: true, unitPriceCents: true },
      }),
      prisma.transaction.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          student: { select: { name: true, avatarColor: true } },
          items: true,
        },
      }),
    ]);

  const top = [...itemsSemana
    .reduce((map, i) => {
      const e = map.get(i.productName) ?? { qty: 0, cents: 0 };
      e.qty += i.qty;
      e.cents += i.qty * i.unitPriceCents;
      map.set(i.productName, e);
      return map;
    }, new Map<string, { qty: number; cents: number }>())]
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5);
  const maxQty = top[0]?.[1].qty ?? 1;

  const stats = [
    {
      label: "Ventas de hoy",
      value: mxn(Math.abs(ventasHoy._sum.amountCents ?? 0)),
      sub: `${ventasHoy._count} cobros`,
      emoji: "🧾",
    },
    {
      label: "Recargas de hoy",
      value: mxn(recargasHoy._sum.amountCents ?? 0),
      sub: `${recargasHoy._count} recargas`,
      emoji: "💵",
    },
    {
      label: "Saldo en circulación",
      value: mxn(saldoTotal._sum.balanceCents ?? 0),
      sub: "suma de todos los alumnos",
      emoji: "🏦",
    },
    {
      label: "Alumnos activos",
      value: String(alumnosActivos),
      sub: "con cuenta en la cafetería",
      emoji: "🎒",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/admin" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">¡Hola, {session.name.split(" ")[0]}! ☀️</h1>
            <p className="mt-0.5 text-sm capitalize text-cacao/55">
              {fechaLarga(new Date())}
            </p>
          </div>
          <Link
            href="/pos"
            className="rounded-full bg-gradient-to-br from-brand-500 to-brand-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105"
          >
            Abrir caja →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-3xl border border-cacao/8 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-cacao/55">{s.label}</p>
                <span className="text-xl">{s.emoji}</span>
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs text-cacao/45">{s.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          {/* Top productos */}
          <section className="rounded-3xl border border-cacao/8 bg-white p-6 shadow-sm">
            <h2 className="font-bold">⭐ Lo más vendido (7 días)</h2>
            {top.length === 0 ? (
              <p className="mt-4 text-sm text-cacao/50">
                Aún no hay ventas esta semana.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {top.map(([name, t]) => (
                  <li key={name}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-semibold">{name}</span>
                      <span className="text-cacao/55">
                        {t.qty} uds · {mxn(t.cents)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-crema">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
                        style={{ width: `${Math.max((t.qty / maxQty) * 100, 6)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Últimos movimientos */}
          <section className="rounded-3xl border border-cacao/8 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">🕑 Últimos movimientos</h2>
              <Link
                href="/admin/movimientos"
                className="text-sm font-semibold text-brand-600 hover:underline"
              >
                Ver todos
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-cacao/6">
              {ultimos.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${avatarClasses(t.student.avatarColor)}`}
                  >
                    {iniciales(t.student.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {t.student.name}
                    </p>
                    <p className="truncate text-xs text-cacao/50">
                      {t.type === "COMPRA"
                        ? t.items.map((i) => `${i.qty}× ${i.productName}`).join(", ")
                        : t.type === "RECARGA"
                          ? `Recarga ${t.method === "APP" ? "desde la app" : (t.method ?? "").toLowerCase()}`
                          : "Ajuste"}{" "}
                      · {fechaCorta(t.createdAt)}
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
          </section>
        </div>
      </main>
    </div>
  );
}
