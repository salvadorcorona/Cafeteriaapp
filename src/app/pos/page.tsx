import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Topbar } from "@/components/topbar";
import { PosClient } from "./pos-client";

export default async function PosPage() {
  const session = await requireRole("ADMIN", "CAJERO");

  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      priceCents: true,
      category: true,
      emoji: true,
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar user={session} active="/pos" />
      <PosClient products={products} />
    </div>
  );
}
