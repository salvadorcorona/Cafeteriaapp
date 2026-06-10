"use client";

import { useActionState, useEffect, useRef } from "react";
import { crearPadre, type ActionState } from "@/lib/actions/admin";

const inputClass =
  "w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export function NuevaFamiliaForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    crearPadre,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="mt-5 space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Nombre del papá o mamá
        </label>
        <input name="name" required placeholder="Nombre completo" className={inputClass} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Correo</label>
        <input
          name="email"
          type="email"
          required
          placeholder="correo@ejemplo.mx"
          className={inputClass}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold">
          Contraseña temporal
        </label>
        <input
          name="password"
          required
          minLength={6}
          placeholder="Mínimo 6 caracteres"
          className={inputClass}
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
        disabled={pending}
        className="w-full rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 py-3 font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105 disabled:opacity-60"
      >
        {pending ? "Creando…" : "Crear cuenta"}
      </button>
    </form>
  );
}
