import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeForRole } from "@/lib/auth";
import { Logo } from "@/components/logo";

const features = [
  {
    emoji: "👨‍👩‍👧",
    title: "Papás tranquilos",
    text: "Recargan saldo desde su celular y ven en qué gasta su hijo, al momento.",
  },
  {
    emoji: "⚡",
    title: "Caja sin filas",
    text: "El cajero busca al alumno por su número, marca los productos y cobra en segundos.",
  },
  {
    emoji: "🚫💵",
    title: "Cero efectivo",
    text: "Los niños no cargan dinero: no se pierde, no se lo gastan en otra cosa.",
  },
  {
    emoji: "📊",
    title: "Reportes claros",
    text: "Ventas del día, productos estrella y saldos, todo en un panel para el dueño.",
  },
  {
    emoji: "🛡️",
    title: "Límites y control",
    text: "Los papás pueden fijar un límite de gasto diario por alumno.",
  },
  {
    emoji: "🇲🇽",
    title: "Hecho para México",
    text: "Pensado para cafeterías de escuelas privadas mexicanas, en pesos y en español.",
  },
];

export default async function Home() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.role));

  return (
    <main className="flex-1">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <Link
          href="/login"
          className="rounded-full bg-cacao px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cacao/85"
        >
          Iniciar sesión
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-10 pt-14 text-center">
        <span className="inline-block rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-700">
          La cafetería escolar, sin efectivo
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
          Los papás recargan, los niños solo dicen su{" "}
          <span className="text-brand-600">número</span>.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-cacao/70">
          Cafeteriapp conecta a las familias con la cafetería de su escuela:
          saldo prepagado, cobro instantáneo en caja y visibilidad total de cada
          compra.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login"
            className="rounded-full bg-gradient-to-br from-brand-500 to-brand-600 px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-500/30 transition hover:scale-[1.02] hover:shadow-xl"
          >
            Probar la demo
          </Link>
          <a
            href="#como-funciona"
            className="rounded-full border-2 border-cacao/15 px-8 py-3.5 text-base font-semibold transition hover:border-cacao/30"
          >
            Cómo funciona
          </a>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-3xl border border-cacao/8 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="text-3xl">{f.emoji}</div>
              <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-cacao/65">
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 p-8 text-white sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Prueba la demo con estas cuentas
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ["🧑‍🍳 Dueño / Admin", "admin@cafeteria.mx", "admin123"],
              ["💳 Cajero (POS)", "cajero@cafeteria.mx", "cajero123"],
              ["👨‍👧 Papá", "papa@familia.mx", "papa123"],
            ].map(([rol, email, pass]) => (
              <div key={email} className="rounded-2xl bg-white/12 p-5 backdrop-blur">
                <p className="font-bold">{rol}</p>
                <p className="mt-2 font-mono text-sm opacity-90">{email}</p>
                <p className="font-mono text-sm opacity-90">{pass}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-cacao/8 py-8 text-center text-sm text-cacao/50">
        Cafeteriapp · Hecho con cariño para las escuelas de México 🇲🇽
      </footer>
    </main>
  );
}
