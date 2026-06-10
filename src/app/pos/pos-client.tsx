"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cobrar } from "@/lib/actions/pos";
import { mxn, iniciales, avatarClasses } from "@/lib/format";

type Product = {
  id: string;
  name: string;
  priceCents: number;
  category: string;
  emoji: string;
};

type StudentHit = {
  id: string;
  studentNumber: string;
  name: string;
  grade: string | null;
  avatarColor: string;
  balanceCents: number;
  dailyLimitCents: number | null;
  spentTodayCents: number;
};

type CartLine = { product: Product; qty: number };

export function PosClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [student, setStudent] = useState<StudentHit | null>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<StudentHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    total: number;
    newBalance: number;
    name: string;
  } | null>(null);
  const [pending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () => ["Todos", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );
  const visible =
    category === "Todos"
      ? products
      : products.filter((p) => p.category === category);

  const totalCents = cart.reduce(
    (sum, l) => sum + l.product.priceCents * l.qty,
    0
  );

  // Búsqueda con debounce
  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/pos/students?q=${encodeURIComponent(query.trim())}`
        );
        const data = await res.json();
        setHits(data.students ?? []);
      } catch {
        setHits([]);
      } finally {
        setSearching(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  function selectStudent(s: StudentHit) {
    setStudent(s);
    setQuery("");
    setHits([]);
    setError(null);
  }

  function onSearchEnter() {
    const exact = hits.find((h) => h.studentNumber === query.trim());
    if (exact) selectStudent(exact);
    else if (hits.length === 1) selectStudent(hits[0]);
  }

  function add(product: Product) {
    setError(null);
    setCart((prev) => {
      const line = prev.find((l) => l.product.id === product.id);
      if (line) {
        return prev.map((l) =>
          l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  }

  function setQty(productId: string, qty: number) {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.product.id !== productId)
        : prev.map((l) => (l.product.id === productId ? { ...l, qty } : l))
    );
  }

  function charge() {
    if (!student || !cart.length || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await cobrar(
        student.id,
        cart.map((l) => ({ productId: l.product.id, qty: l.qty }))
      );
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess({
        total: result.totalCents,
        newBalance: result.newBalanceCents,
        name: student.name.split(" ")[0],
      });
      setCart([]);
      setStudent(null);
      router.refresh();
      setTimeout(() => {
        setSuccess(null);
        searchRef.current?.focus();
      }, 2600);
    });
  }

  const limiteRestante =
    student?.dailyLimitCents != null
      ? Math.max(student.dailyLimitCents - student.spentTodayCents, 0)
      : null;
  const saldoInsuficiente = student != null && totalCents > student.balanceCents;

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 gap-5 px-5 py-5 lg:grid-cols-[1fr_390px]">
      {/* ---------- Productos ---------- */}
      <section>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === c
                  ? "bg-cacao text-white"
                  : "bg-white text-cacao/60 ring-1 ring-cacao/10 hover:text-cacao"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => (
            <button
              key={p.id}
              onClick={() => add(p)}
              className="group rounded-2xl border border-cacao/8 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md active:scale-95"
            >
              <span className="block text-3xl transition group-hover:scale-110">
                {p.emoji}
              </span>
              <span className="mt-2 block text-sm font-bold leading-snug">
                {p.name}
              </span>
              <span className="mt-1 block text-sm font-semibold text-brand-600">
                {mxn(p.priceCents)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- Alumno + cuenta ---------- */}
      <section className="flex flex-col gap-4 lg:sticky lg:top-[72px] lg:h-fit">
        {/* Alumno */}
        <div className="rounded-3xl border border-cacao/8 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wide text-cacao/50">
            Alumno
          </h2>
          {student ? (
            <div className="animate-pop-in mt-3">
              <div className="flex items-center gap-3">
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-2xl text-base font-bold ${avatarClasses(student.avatarColor)}`}
                >
                  {iniciales(student.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{student.name}</p>
                  <p className="text-sm text-cacao/55">
                    #{student.studentNumber}
                    {student.grade ? ` · ${student.grade}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setStudent(null);
                    setTimeout(() => searchRef.current?.focus(), 0);
                  }}
                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                >
                  Cambiar
                </button>
              </div>
              <div className="mt-3 flex items-end justify-between rounded-2xl bg-crema px-4 py-3">
                <span className="text-sm font-semibold text-cacao/55">
                  Saldo disponible
                </span>
                <span
                  className={`text-2xl font-bold ${
                    student.balanceCents <= 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {mxn(student.balanceCents)}
                </span>
              </div>
              {limiteRestante != null && (
                <p className="mt-2 text-xs font-medium text-cacao/55">
                  🛡️ Límite diario: le quedan{" "}
                  <span className="font-bold">{mxn(limiteRestante)}</span> hoy
                </p>
              )}
            </div>
          ) : (
            <div className="relative mt-3">
              <input
                ref={searchRef}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearchEnter()}
                placeholder="Número o nombre del alumno…"
                className="w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 text-base outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
              />
              {query.trim() && (
                <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-cacao/10 bg-white shadow-xl">
                  {searching && hits.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-cacao/50">Buscando…</p>
                  ) : hits.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-cacao/50">
                      Sin resultados para “{query}”.
                    </p>
                  ) : (
                    hits.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => selectStudent(h)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-brand-50"
                      >
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${avatarClasses(h.avatarColor)}`}
                        >
                          {iniciales(h.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">
                            {h.name}
                          </span>
                          <span className="block text-xs text-cacao/55">
                            #{h.studentNumber}
                            {h.grade ? ` · ${h.grade}` : ""}
                          </span>
                        </span>
                        <span className="text-sm font-bold text-emerald-600">
                          {mxn(h.balanceCents)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cuenta */}
        <div className="rounded-3xl border border-cacao/8 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wide text-cacao/50">
            Cuenta
          </h2>
          {cart.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-crema px-4 py-6 text-center text-sm text-cacao/45">
              Toca los productos para agregarlos 🍎
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {cart.map((l) => (
                <li
                  key={l.product.id}
                  className="animate-pop-in flex items-center gap-2 rounded-2xl bg-crema px-3 py-2"
                >
                  <span className="text-xl">{l.product.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{l.product.name}</p>
                    <p className="text-xs text-cacao/55">
                      {mxn(l.product.priceCents)} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setQty(l.product.id, l.qty - 1)}
                      className="grid size-7 place-items-center rounded-lg bg-white text-sm font-bold ring-1 ring-cacao/10 transition hover:bg-rose-50"
                      aria-label="Quitar uno"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-bold">
                      {l.qty}
                    </span>
                    <button
                      onClick={() => setQty(l.product.id, l.qty + 1)}
                      className="grid size-7 place-items-center rounded-lg bg-white text-sm font-bold ring-1 ring-cacao/10 transition hover:bg-emerald-50"
                      aria-label="Agregar uno"
                    >
                      +
                    </button>
                  </div>
                  <span className="w-16 text-right text-sm font-bold">
                    {mxn(l.product.priceCents * l.qty)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-dashed border-cacao/15 pt-4">
            <span className="text-base font-bold">Total</span>
            <span className="text-2xl font-bold">{mxn(totalCents)}</span>
          </div>

          {error && (
            <p className="animate-pop-in mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}
          {saldoInsuficiente && !error && (
            <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
              ⚠️ El total supera el saldo del alumno.
            </p>
          )}

          <button
            onClick={charge}
            disabled={!student || cart.length === 0 || pending || saldoInsuficiente}
            className="mt-4 w-full rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 py-4 text-lg font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-105 active:scale-[0.99] disabled:from-cacao/20 disabled:to-cacao/20 disabled:shadow-none"
          >
            {pending
              ? "Cobrando…"
              : !student
                ? "Selecciona un alumno"
                : cart.length === 0
                  ? "Agrega productos"
                  : `Cobrar ${mxn(totalCents)}`}
          </button>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="mt-2 w-full rounded-xl py-2 text-sm font-semibold text-cacao/50 transition hover:text-rose-600"
            >
              Vaciar cuenta
            </button>
          )}
        </div>
      </section>

      {/* ---------- Confirmación ---------- */}
      {success && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-cacao/40 p-6 backdrop-blur-sm">
          <div className="animate-pop-in w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl">
              ✅
            </span>
            <h3 className="mt-4 text-2xl font-bold">¡Listo!</h3>
            <p className="mt-1 text-cacao/65">
              Se cobraron <strong>{mxn(success.total)}</strong> a {success.name}.
            </p>
            <p className="mt-4 rounded-2xl bg-crema px-4 py-3 text-sm font-semibold text-cacao/70">
              Nuevo saldo:{" "}
              <span className="text-lg font-bold text-emerald-600">
                {mxn(success.newBalance)}
              </span>
            </p>
            <button
              onClick={() => {
                setSuccess(null);
                searchRef.current?.focus();
              }}
              className="mt-5 w-full rounded-2xl bg-cacao py-3 font-bold text-white transition hover:bg-cacao/85"
            >
              Siguiente cliente
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
