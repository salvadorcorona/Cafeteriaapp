export function mxn(cents: number): string {
  return (cents / 100).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

export function fechaCorta(d: Date): string {
  return d.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fechaLarga(d: Date): string {
  return d.toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function iniciales(nombre: string): string {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export const AVATAR_COLORS: Record<string, string> = {
  amber: "bg-amber-200 text-amber-800",
  rose: "bg-rose-200 text-rose-800",
  sky: "bg-sky-200 text-sky-800",
  emerald: "bg-emerald-200 text-emerald-800",
  violet: "bg-violet-200 text-violet-800",
  orange: "bg-orange-200 text-orange-800",
};

export function avatarClasses(color: string): string {
  return AVATAR_COLORS[color] ?? AVATAR_COLORS.amber;
}
