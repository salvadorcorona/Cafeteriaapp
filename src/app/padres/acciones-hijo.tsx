"use client";

import { useActionState, useEffect, useState } from "react";
import { recargaSimulada, fijarLimiteDiario } from "@/lib/actions/padres";
import type { ActionState } from "@/lib/actions/admin";

const MONTOS = [100, 200, 500];

export function RecargaHijo({
  studentId,
  nombre,
}: {
  studentId: string;
  nombre: string;
}) {
  const [amount, setAmount] = useState("");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    recargaSimulada,
    {}
  );

  useEffect(() => {
    if (state.success) setAmount("");
  }, [state]);

  return (
    <form action={formAction}>
      <h3 className="text-sm font-bold uppercase tracking-wide text-cacao/50">
        Recargar saldo a {nombre}
      </h3>
      <input type="hidden" name="studentId" value={studentId} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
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
        <div className="relative flex-1 basis-28">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-cacao/40">
            $
          </span>
          <input
            name="amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="Otro monto"
            className="w-full rounded-full border border-cacao/15 bg-crema/60 py-2 pl-7 pr-3 text-sm font-semibold outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <button
          type="submit"
          disabled={pending || !amount}
          className="rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-md shadow-emerald-500/25 transition hover:brightness-105 disabled:from-cacao/20 disabled:to-cacao/20 disabled:shadow-none"
        >
          {pending ? "…" : "Recargar"}
        </button>
      </div>
      {state.error && (
        <p className="animate-pop-in mt-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="animate-pop-in mt-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          ✅ {state.success}
        </p>
      )}
    </form>
  );
}

export function LimiteHijo({
  studentId,
  limiteActual,
}: {
  studentId: string;
  limiteActual: number | null;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    fijarLimiteDiario,
    {}
  );

  return (
    <form action={formAction}>
      <h3 className="text-sm font-bold uppercase tracking-wide text-cacao/50">
        Límite de gasto diario
      </h3>
      <input type="hidden" name="studentId" value={studentId} />
      <div className="mt-2 flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-cacao/40">
            $
          </span>
          <input
            name="dailyLimit"
            defaultValue={limiteActual ? (limiteActual / 100).toFixed(2) : ""}
            inputMode="decimal"
            placeholder="Sin límite"
            className="w-full rounded-full border border-cacao/15 bg-crema/60 py-2 pl-7 pr-3 text-sm font-semibold outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-cacao px-5 py-2 text-sm font-bold text-white transition hover:bg-cacao/85 disabled:opacity-60"
        >
          {pending ? "…" : "Guardar"}
        </button>
      </div>
      <p className="mt-1.5 text-xs text-cacao/45">
        Déjalo vacío para quitar el límite. La caja no podrá cobrarle más de
        esto por día.
      </p>
      {state.error && (
        <p className="animate-pop-in mt-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="animate-pop-in mt-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          ✅ {state.success}
        </p>
      )}
    </form>
  );
}
