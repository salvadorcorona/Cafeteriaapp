"use client";

import { useActionState, useEffect, useState } from "react";
import { registrarRecarga, type ActionState } from "@/lib/actions/admin";
import { mxn, iniciales, avatarClasses } from "@/lib/format";

type StudentHit = {
  id: string;
  studentNumber: string;
  name: string;
  grade: string | null;
  avatarColor: string;
  balanceCents: number;
};

const MONTOS = [50, 100, 200, 300, 500];

export function RecargaClient() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<StudentHit[]>([]);
  const [student, setStudent] = useState<StudentHit | null>(null);
  const [amount, setAmount] = useState<string>("");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    registrarRecarga,
    {}
  );

  useEffect(() => {
    if (!query.trim()) {
      setHits([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/pos/students?q=${encodeURIComponent(query.trim())}`
        );
        const data = await res.json();
        setHits(data.students ?? []);
      } catch {
        setHits([]);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  // Al completarse la recarga, limpiar el formulario
  useEffect(() => {
    if (state.success) {
      setStudent(null);
      setAmount("");
      setQuery("");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-5">
      {/* Alumno */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Alumno</label>
        {student ? (
          <div className="flex items-center gap-3 rounded-2xl bg-crema px-4 py-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${avatarClasses(student.avatarColor)}`}
            >
              {iniciales(student.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{student.name}</p>
              <p className="text-xs text-cacao/55">
                #{student.studentNumber} · Saldo actual{" "}
                <strong className="text-emerald-600">
                  {mxn(student.balanceCents)}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudent(null)}
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              Cambiar
            </button>
            <input type="hidden" name="studentId" value={student.id} />
          </div>
        ) : (
          <div className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Número o nombre del alumno…"
              className="w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
            {query.trim() && hits.length > 0 && (
              <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-cacao/10 bg-white shadow-xl">
                {hits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setStudent(h);
                      setQuery("");
                    }}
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
                      </span>
                    </span>
                    <span className="text-sm font-bold text-emerald-600">
                      {mxn(h.balanceCents)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Monto */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Monto</label>
        <div className="flex flex-wrap gap-2">
          {MONTOS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setAmount(String(m))}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                amount === String(m)
                  ? "bg-cacao text-white"
                  : "bg-crema ring-1 ring-cacao/10 hover:ring-cacao/25"
              }`}
            >
              ${m}
            </button>
          ))}
        </div>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-cacao/40">
            $
          </span>
          <input
            name="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="0.00"
            className="w-full rounded-xl border border-cacao/15 bg-crema/60 py-3 pl-8 pr-4 text-lg font-bold outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
      </div>

      {/* Método */}
      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Método de pago
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-crema py-3 text-sm font-bold ring-1 ring-cacao/10 transition has-[:checked]:bg-cacao has-[:checked]:text-white">
            <input type="radio" name="method" value="EFECTIVO" defaultChecked className="sr-only" />
            💵 Efectivo
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-crema py-3 text-sm font-bold ring-1 ring-cacao/10 transition has-[:checked]:bg-cacao has-[:checked]:text-white">
            <input type="radio" name="method" value="TRANSFERENCIA" className="sr-only" />
            🏦 Transferencia
          </label>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Nota <span className="font-normal text-cacao/45">(opcional)</span>
        </label>
        <input
          name="note"
          placeholder="Ej. pagó la mamá en ventanilla"
          className="w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
      </div>

      {state.error && (
        <p className="animate-pop-in rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="animate-pop-in rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          ✅ {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !student}
        className="w-full rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 py-4 text-lg font-bold text-white shadow-lg shadow-brand-500/25 transition hover:brightness-105 disabled:from-cacao/20 disabled:to-cacao/20 disabled:shadow-none"
      >
        {pending ? "Registrando…" : "Registrar recarga"}
      </button>
    </form>
  );
}
