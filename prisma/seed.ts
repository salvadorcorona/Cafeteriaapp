import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Sembrando datos de demostración...");

  const [admin, cajero, padre1, padre2] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@cafeteria.mx",
        password: await bcrypt.hash("admin123", 10),
        name: "Lupita Hernández",
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "cajero@cafeteria.mx",
        password: await bcrypt.hash("cajero123", 10),
        name: "Carlos Ramírez",
        role: "CAJERO",
      },
    }),
    prisma.user.create({
      data: {
        email: "papa@familia.mx",
        password: await bcrypt.hash("papa123", 10),
        name: "Alejandro Torres",
        role: "PADRE",
      },
    }),
    prisma.user.create({
      data: {
        email: "mama@familia.mx",
        password: await bcrypt.hash("mama123", 10),
        name: "María Fernanda López",
        role: "PADRE",
      },
    }),
  ]);

  const alumnos = await Promise.all([
    prisma.student.create({
      data: {
        studentNumber: "1001",
        name: "Santiago Torres López",
        grade: "3°A Primaria",
        avatarColor: "sky",
        balanceCents: 25000,
        parentId: padre1.id,
      },
    }),
    prisma.student.create({
      data: {
        studentNumber: "1002",
        name: "Valentina Torres López",
        grade: "5°B Primaria",
        avatarColor: "rose",
        balanceCents: 18550,
        dailyLimitCents: 8000,
        parentId: padre1.id,
      },
    }),
    prisma.student.create({
      data: {
        studentNumber: "1003",
        name: "Diego Martínez Soto",
        grade: "1°C Secundaria",
        avatarColor: "emerald",
        balanceCents: 9000,
        parentId: padre2.id,
      },
    }),
    prisma.student.create({
      data: {
        studentNumber: "1004",
        name: "Regina Castillo Vega",
        grade: "2°A Secundaria",
        avatarColor: "violet",
        balanceCents: 4250,
      },
    }),
    prisma.student.create({
      data: {
        studentNumber: "1005",
        name: "Emiliano Ruiz Cano",
        grade: "6°A Primaria",
        avatarColor: "orange",
        balanceCents: 0,
      },
    }),
  ]);

  const productos = await prisma.product.createManyAndReturn({
    data: [
      { name: "Torta de jamón", priceCents: 4500, category: "Comida", emoji: "🥪" },
      { name: "Quesadilla", priceCents: 3000, category: "Comida", emoji: "🫓" },
      { name: "Molletes", priceCents: 3500, category: "Comida", emoji: "🍞" },
      { name: "Chilaquiles", priceCents: 5500, category: "Comida", emoji: "🍳" },
      { name: "Tacos dorados (3)", priceCents: 4000, category: "Comida", emoji: "🌮" },
      { name: "Sándwich integral", priceCents: 3800, category: "Comida", emoji: "🥬" },
      { name: "Fruta picada", priceCents: 2500, category: "Saludable", emoji: "🍉" },
      { name: "Yogurt con granola", priceCents: 3200, category: "Saludable", emoji: "🥣" },
      { name: "Ensalada de pollo", priceCents: 5000, category: "Saludable", emoji: "🥗" },
      { name: "Vasito de jícama", priceCents: 2000, category: "Saludable", emoji: "🥒" },
      { name: "Agua de jamaica", priceCents: 1800, category: "Bebidas", emoji: "🧃" },
      { name: "Agua de horchata", priceCents: 1800, category: "Bebidas", emoji: "🥛" },
      { name: "Agua natural 600ml", priceCents: 1200, category: "Bebidas", emoji: "💧" },
      { name: "Jugo de naranja", priceCents: 2500, category: "Bebidas", emoji: "🍊" },
      { name: "Palomitas naturales", priceCents: 1500, category: "Snacks", emoji: "🍿" },
      { name: "Galletas de avena", priceCents: 1200, category: "Snacks", emoji: "🍪" },
      { name: "Gelatina", priceCents: 1000, category: "Snacks", emoji: "🍮" },
      { name: "Plátano", priceCents: 800, category: "Snacks", emoji: "🍌" },
    ],
  });

  // Historial de ejemplo: recargas y compras de los últimos días
  const torta = productos.find((p) => p.name === "Torta de jamón")!;
  const jamaica = productos.find((p) => p.name === "Agua de jamaica")!;
  const fruta = productos.find((p) => p.name === "Fruta picada")!;
  const galletas = productos.find((p) => p.name === "Galletas de avena")!;

  const hace = (dias: number, hora: number) => {
    const d = new Date();
    d.setDate(d.getDate() - dias);
    d.setHours(hora, Math.floor(Math.random() * 50) + 5, 0, 0);
    return d;
  };

  const [santiago, valentina, diego] = alumnos;

  await prisma.transaction.create({
    data: {
      type: "RECARGA",
      method: "APP",
      amountCents: 30000,
      balanceAfterCents: 30000,
      studentId: santiago.id,
      createdById: padre1.id,
      createdAt: hace(4, 8),
    },
  });

  await prisma.transaction.create({
    data: {
      type: "COMPRA",
      amountCents: -(torta.priceCents + jamaica.priceCents),
      balanceAfterCents: 30000 - (torta.priceCents + jamaica.priceCents),
      studentId: santiago.id,
      createdById: cajero.id,
      createdAt: hace(3, 11),
      items: {
        create: [
          { productId: torta.id, productName: torta.name, unitPriceCents: torta.priceCents, qty: 1 },
          { productId: jamaica.id, productName: jamaica.name, unitPriceCents: jamaica.priceCents, qty: 1 },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      type: "RECARGA",
      method: "EFECTIVO",
      amountCents: 20000,
      balanceAfterCents: 21550,
      studentId: valentina.id,
      createdById: admin.id,
      createdAt: hace(2, 9),
    },
  });

  await prisma.transaction.create({
    data: {
      type: "COMPRA",
      amountCents: -(fruta.priceCents + galletas.priceCents * 2),
      balanceAfterCents: 18550,
      studentId: valentina.id,
      createdById: cajero.id,
      createdAt: hace(1, 12),
      items: {
        create: [
          { productId: fruta.id, productName: fruta.name, unitPriceCents: fruta.priceCents, qty: 1 },
          { productId: galletas.id, productName: galletas.name, unitPriceCents: galletas.priceCents, qty: 2 },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      type: "RECARGA",
      method: "TRANSFERENCIA",
      amountCents: 9000,
      balanceAfterCents: 9000,
      studentId: diego.id,
      createdById: admin.id,
      createdAt: hace(1, 8),
    },
  });

  console.log("Listo: 4 usuarios, 5 alumnos, 18 productos y movimientos de ejemplo.");
  console.log("Accesos de demo:");
  console.log("  Admin:  admin@cafeteria.mx / admin123");
  console.log("  Cajero: cajero@cafeteria.mx / cajero123");
  console.log("  Papá:   papa@familia.mx / papa123");
  console.log("  Mamá:   mama@familia.mx / mama123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
