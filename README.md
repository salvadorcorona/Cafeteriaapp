# 🍎 Cafeteriapp

Plataforma de saldo prepago para cafeterías de escuelas privadas de México.
Los papás recargan saldo, los alumnos compran con su **número de alumno** y la
cafetería cobra en segundos desde el punto de venta.

## Las tres caras de la app

| Rol | Ruta | Qué puede hacer |
| --- | --- | --- |
| 🧑‍🍳 **Admin** (dueño) | `/admin` | Resumen de ventas, productos, alumnos, familias, recargas y movimientos |
| 💳 **Cajero** | `/pos` | Cobrar buscando al alumno por número o nombre; registrar recargas en efectivo/transferencia |
| 👨‍👧 **Papá/Mamá** | `/padres` | Ver saldos y compras de sus hijos, recargar (demo) y fijar límite de gasto diario |

## Correr el proyecto

```bash
npm install
npx prisma db push   # crea la base de datos SQLite
npm run db:seed      # datos de demostración
npm run dev          # http://localhost:3000
```

### Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Admin | `admin@cafeteria.mx` | `admin123` |
| Cajero | `cajero@cafeteria.mx` | `cajero123` |
| Papá | `papa@familia.mx` | `papa123` |
| Mamá | `mama@familia.mx` | `mama123` |

## Stack

- **Next.js 16** (App Router, Server Actions) + **TypeScript**
- **Tailwind CSS 4**
- **Prisma + SQLite** (local; diseñado para migrar a Postgres/Supabase)
- Sesiones JWT en cookie httpOnly (`jose` + `bcryptjs`)

## Decisiones del MVP

- 💵 **Pagos simulados**: las recargas de los papás desde la app son demo (sin
  pasarela). El cajero/admin registra recargas reales en efectivo o
  transferencia. Siguiente paso: integrar Mercado Pago o Stripe.
- 🔢 **Identificación por número de alumno**: la búsqueda del POS acepta número
  o nombre. Un lector de código de barras/QR que escriba como teclado funciona
  tal cual (teclea el número y Enter selecciona la coincidencia exacta).
- 🛡️ **Límite diario por alumno**: si el papá lo fija, la caja no puede
  cobrarle más de ese monto por día.
- 💰 Todo el dinero se guarda en **centavos (enteros)** para evitar errores de
  redondeo; los cobros son transacciones atómicas con verificación de saldo.

## Estructura

```
prisma/schema.prisma     Modelos: User, Student, Product, Transaction, TransactionItem
src/lib/auth.ts          Sesiones JWT + control de roles
src/lib/actions/         Server actions: auth, pos (cobro), admin (CRUD/recargas), padres
src/app/pos/             Punto de venta + recargas
src/app/admin/           Panel: resumen, productos, alumnos, familias, movimientos
src/app/padres/          Portal de familias
```
