import Link from "next/link";
import { logout } from "@/lib/actions/auth";
import type { SessionUser } from "@/lib/auth";
import { Logo } from "@/components/logo";

const navByRole: Record<string, { href: string; label: string }[]> = {
  ADMIN: [
    { href: "/admin", label: "Resumen" },
    { href: "/admin/productos", label: "Productos" },
    { href: "/admin/alumnos", label: "Alumnos" },
    { href: "/admin/familias", label: "Familias" },
    { href: "/admin/movimientos", label: "Movimientos" },
    { href: "/pos", label: "Caja" },
  ],
  CAJERO: [
    { href: "/pos", label: "Caja" },
    { href: "/pos/recargas", label: "Recargas" },
  ],
  PADRE: [{ href: "/padres", label: "Mis hijos" }],
};

export function Topbar({
  user,
  active,
}: {
  user: SessionUser;
  active: string;
}) {
  const nav = navByRole[user.role] ?? [];
  return (
    <header className="sticky top-0 z-40 border-b border-cacao/8 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-3">
        <Link href="/" className="shrink-0">
          <Logo size="sm" />
        </Link>
        <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === item.href
                  ? "bg-brand-100 text-brand-700"
                  : "text-cacao/60 hover:bg-cacao/5 hover:text-cacao"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm font-medium text-cacao/60 sm:block">
            {user.name}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-cacao/15 px-4 py-2 text-sm font-semibold text-cacao/70 transition hover:border-cacao/30 hover:text-cacao"
            >
              Salir
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
