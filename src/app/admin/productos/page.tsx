import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { ProductosClient } from "./productos-client";

export default async function ProductosPage() {
  const session = await requireRole("ADMIN");

  const products = await prisma.product.findMany({
    orderBy: [{ active: "desc" }, { category: "asc" }, { name: "asc" }],
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/admin/productos" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7">
        <ProductosClient
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            priceCents: p.priceCents,
            category: p.category,
            emoji: p.emoji,
            active: p.active,
          }))}
        />
      </main>
    </div>
  );
}
