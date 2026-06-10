import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeForRole } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(homeForRole(session.role));

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Link href="/">
            <Logo size="lg" />
          </Link>
        </div>
        <div className="mt-8 rounded-3xl border border-cacao/8 bg-white p-8 shadow-lg shadow-cacao/5">
          <h1 className="text-2xl font-bold">¡Hola de nuevo! 👋</h1>
          <p className="mt-1 text-sm text-cacao/60">
            Inicia sesión para entrar a tu panel.
          </p>
          <LoginForm />
        </div>
        <div className="mt-6 rounded-2xl bg-brand-100/60 p-4 text-sm text-cacao/70">
          <p className="font-semibold text-cacao">Cuentas de demostración</p>
          <p className="mt-1 font-mono text-xs leading-5">
            admin@cafeteria.mx / admin123
            <br />
            cajero@cafeteria.mx / cajero123
            <br />
            papa@familia.mx / papa123
          </p>
        </div>
      </div>
    </main>
  );
}
