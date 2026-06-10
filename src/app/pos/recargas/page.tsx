import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { RecargaClient } from "./recarga-client";

export default async function RecargasPage() {
  const session = await requireRole("ADMIN", "CAJERO");

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/pos/recargas" />
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-8">
        <h1 className="text-2xl font-bold">Registrar recarga 💵</h1>
        <p className="mt-1 text-sm text-cacao/60">
          Para cuando los papás pagan en efectivo o por transferencia
          directamente en la cafetería.
        </p>
        <div className="mt-6 rounded-3xl border border-cacao/8 bg-white p-6 shadow-sm">
          <RecargaClient />
        </div>
      </main>
    </div>
  );
}
