"use client";

import { useActionState, useEffect, useState } from "react";
import {
  guardarAlumno,
  alternarAlumno,
  registrarRecarga,
  type ActionState,
} from "@/lib/actions/admin";
import { mxn, iniciales, avatarClasses, AVATAR_COLORS } from "@/lib/format";

type Student = {
  id: string;
  studentNumber: string;
  name: string;
  grade: string | null;
  avatarColor: string;
  balanceCents: number;
  dailyLimitCents: number | null;
  active: boolean;
  parentEmail: string | null;
  parentName: string | null;
};

const inputClass =
  "w-full rounded-xl border border-cacao/15 bg-crema/60 px-4 py-3 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export function AlumnosClient({ students }: { students: Student[] }) {
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState<Student | "nuevo" | null>(null);
  const [recargando, setRecargando] = useState<Student | null>(null);

  const [editState, editAction, editPending] = useActionState<ActionState, FormData>(
    guardarAlumno,
    {}
  );
  const [recState, recAction, recPending] = useActionState<ActionState, FormData>(
    registrarRecarga,
    {}
  );

  useEffect(() => {
    if (editState.success) setEditing(null);
  }, [editState]);
  useEffect(() => {
    if (recState.success) setRecargando(null);
  }, [recState]);

  const q = filter.trim().toLowerCase();
  const visibles = q
    ? students.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.studentNumber.includes(q) ||
          (s.grade ?? "").toLowerCase().includes(q)
      )
    : students;

  const student = editing === "nuevo" ? null : editing;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Alumnos 🎒</h1>
          <p className="mt-0.5 text-sm text-cacao/55">
            {students.filter((s) => s.active).length} activos · saldo total{" "}
            {mxn(students.reduce((sum, s) => sum + (s.active ? s.balanceCents : 0), 0))}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Buscar alumno…"
            className="w-56 rounded-full border border-cacao/15 bg-white px-5 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
          <button
            onClick={() => setEditing("nuevo")}
            className="rounded-full bg-gradient-to-br from-brand-500 to-brand-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105"
          >
            + Nuevo alumno
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-cacao/8 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-crema/70 text-xs uppercase tracking-wide text-cacao/50">
            <tr>
              <th className="px-5 py-3.5 font-bold">Alumno</th>
              <th className="hidden px-5 py-3.5 font-bold md:table-cell">Familia</th>
              <th className="px-5 py-3.5 text-right font-bold">Saldo</th>
              <th className="hidden px-5 py-3.5 text-right font-bold sm:table-cell">
                Límite diario
              </th>
              <th className="px-5 py-3.5 text-right font-bold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cacao/6">
            {visibles.map((s) => (
              <tr key={s.id} className={s.active ? "" : "opacity-45"}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl text-xs font-bold ${avatarClasses(s.avatarColor)}`}
                    >
                      {iniciales(s.name)}
                    </span>
                    <div>
                      <p className="font-bold">{s.name}</p>
                      <p className="text-xs text-cacao/50">
                        #{s.studentNumber}
                        {s.grade ? ` · ${s.grade}` : ""}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-5 py-3.5 text-cacao/60 md:table-cell">
                  {s.parentName ?? <span className="text-cacao/35">Sin vincular</span>}
                </td>
                <td
                  className={`px-5 py-3.5 text-right font-bold ${
                    s.balanceCents <= 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {mxn(s.balanceCents)}
                </td>
                <td className="hidden px-5 py-3.5 text-right text-cacao/60 sm:table-cell">
                  {s.dailyLimitCents ? mxn(s.dailyLimitCents) : "—"}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setRecargando(s)}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      Recargar
                    </button>
                    <button
                      onClick={() => setEditing(s)}
                      className="rounded-lg bg-crema px-3 py-1.5 text-xs font-bold transition hover:bg-brand-100"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => alternarAlumno(s.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        s.active
                          ? "bg-crema text-rose-600 hover:bg-rose-50"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {s.active ? "Baja" : "Alta"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {visibles.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-cacao/45">
                  No se encontraron alumnos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal alta/edición */}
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
              {student ? "Editar alumno" : "Nuevo alumno"}
            </h2>
            <form action={editAction} className="mt-5 space-y-4">
              {student && <input type="hidden" name="id" value={student.id} />}
              <div className="grid grid-cols-[110px_1fr] gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Número
                  </label>
                  <input
                    name="studentNumber"
                    required
                    defaultValue={student?.studentNumber}
                    placeholder="1006"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Nombre completo
                  </label>
                  <input
                    name="name"
                    required
                    defaultValue={student?.name}
                    placeholder="Nombre y apellidos"
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Grado y grupo
                  </label>
                  <input
                    name="grade"
                    defaultValue={student?.grade ?? ""}
                    placeholder="3°A Primaria"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">
                    Límite diario (MXN)
                  </label>
                  <input
                    name="dailyLimit"
                    inputMode="decimal"
                    defaultValue={
                      student?.dailyLimitCents
                        ? (student.dailyLimitCents / 100).toFixed(2)
                        : ""
                    }
                    placeholder="Sin límite"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Correo del papá/mamá{" "}
                  <span className="font-normal text-cacao/45">(opcional)</span>
                </label>
                <input
                  name="parentEmail"
                  type="email"
                  defaultValue={student?.parentEmail ?? ""}
                  placeholder="papa@familia.mx"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Color</label>
                <div className="flex gap-2">
                  {Object.keys(AVATAR_COLORS).map((c) => (
                    <label key={c} className="cursor-pointer">
                      <input
                        type="radio"
                        name="avatarColor"
                        value={c}
                        defaultChecked={(student?.avatarColor ?? "amber") === c}
                        className="peer sr-only"
                      />
                      <span
                        className={`block size-9 rounded-xl ring-offset-2 transition peer-checked:ring-2 peer-checked:ring-cacao ${AVATAR_COLORS[c].split(" ")[0]}`}
                      />
                    </label>
                  ))}
                </div>
              </div>

              {editState.error && (
                <p className="animate-pop-in rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {editState.error}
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
                  disabled={editPending}
                  className="flex-1 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 py-3 font-bold text-white shadow-md shadow-brand-500/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {editPending ? "Guardando…" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal recarga rápida */}
      {recargando && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-cacao/40 p-6 backdrop-blur-sm"
          onClick={() => setRecargando(null)}
        >
          <div
            className="animate-pop-in w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold">Recargar saldo</h2>
            <p className="mt-1 text-sm text-cacao/60">
              {recargando.name} · saldo actual{" "}
              <strong className="text-emerald-600">{mxn(recargando.balanceCents)}</strong>
            </p>
            <form action={recAction} className="mt-5 space-y-4">
              <input type="hidden" name="studentId" value={recargando.id} />
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Monto (MXN)
                </label>
                <input
                  name="amount"
                  required
                  autoFocus
                  inputMode="decimal"
                  placeholder="200.00"
                  className={inputClass}
                />
              </div>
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

              {recState.error && (
                <p className="animate-pop-in rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {recState.error}
                </p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setRecargando(null)}
                  className="flex-1 rounded-xl border border-cacao/15 py-3 font-semibold text-cacao/60 transition hover:border-cacao/30"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={recPending}
                  className="flex-1 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 py-3 font-bold text-white shadow-md shadow-emerald-500/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {recPending ? "Aplicando…" : "Recargar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
