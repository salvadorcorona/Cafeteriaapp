"use client";

import { useActionState, useEffect, useState } from "react";
import {
  guardarProducto,
  alternarProducto,
  type ActionState,
} from "@/lib/actions/admin";
import { mxn } from "@/lib/format";

type Product = {
  id: string;
  name: string;
  priceCents: number;
  category: string;
  emoji: string;
  active: boolean;
};

const inputClass =
  "w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export function ProductosClient({ products }: { products: Product[] }) {
  const [editing, setEditing] = useState<Product | "nuevo" | null>(null);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    guardarProducto,
    {}
  );

  useEffect(() => {
    if (state.success) setEditing(null);
  }, [state]);

  const categorias = Array.from(new Set(products.map((p) => p.category)));
  const product = editing === "nuevo" ? null : editing;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Productos 🍽️</h1>
          <p className="mt-0.5 text-sm text-cacao/55">
            El menú que ven el cajero y los papás.
          </p>
        </div>
        <button
          onClick={() => setEditing("nuevo")}
          className="rounded-full bg-gradient-to-br from-brand-500 to-brand-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105"
        >
          + Nuevo producto
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p) => (
          <div
            key={p.id}
            className={`rounded-2xl border border-cacao/8 bg-white p-4 shadow-sm transition ${
              p.active ? "" : "opacity-50"
            }`}
          >
            <div className="flex items-start justify-between">
              <span className="text-3xl">{p.emoji}</span>
              <span className="rounded-full bg-crema px-2.5 py-1 text-[11px] font-bold text-cacao/55">
                {p.category}
              </span>
            </div>
            <p className="mt-2 text-sm font-bold leading-snug">{p.name}</p>
            <p className="mt-1 font-semibold text-brand-600">{mxn(p.priceCents)}</p>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setEditing(p)}
                className="flex-1 rounded-lg bg-crema py-1.5 text-xs font-bold transition hover:bg-brand-100"
              >
                Editar
              </button>
              <button
                onClick={() => alternarProducto(p.id)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                  p.active
                    ? "bg-crema text-rose-600 hover:bg-rose-50"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                {p.active ? "Pausar" : "Activar"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-cacao/40 p-6 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <div
            className="animate-pop-in w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold">
              {product ? "Editar producto" : "Nuevo producto"}
            </h2>
            <form action={formAction} className="mt-5 space-y-4">
              {product && <input type="hidden" name="id" value={product.id} />}
              <div className="grid grid-cols-[80px_1fr] gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Emoji</label>
                  <input
                    name="emoji"
                    defaultValue={product?.emoji ?? "🍽️"}
                    className={`${inputClass} text-center text-xl`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Nombre</label>
                  <input
                    name="name"
                    required
                    defaultValue={product?.name}
                    placeholder="Ej. Torta de jamón"
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Precio (MXN)
                  </label>
                  <input
                    name="price"
                    required
                    inputMode="decimal"
                    defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""}
                    placeholder="45.00"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Categoría
                  </label>
                  <input
                    name="category"
                    list="categorias"
                    defaultValue={product?.category ?? ""}
                    placeholder="Comida"
                    className={inputClass}
                  />
                  <datalist id="categorias">
                    {categorias.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>

              {state.error && (
                <p className="animate-pop-in rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {state.error}
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex-1 rounded-xl border border-cacao/15 py-3 font-semibold text-cacao/60 transition hover:border-cacao/30"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 py-3 font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {pending ? "Guardando…" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
