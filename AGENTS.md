<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Cafeteriapp

Saldo prepago para cafeterías escolares (México). Tres roles: ADMIN (`/admin`),
CAJERO (`/pos`), PADRE (`/padres`). UI siempre en español.

- Base de datos: Prisma + SQLite (`prisma/schema.prisma`, `npx prisma db push`,
  seed con `npm run db:seed`). Dinero en centavos (Int), nunca floats.
- Auth: sesiones JWT en cookie httpOnly (`src/lib/auth.ts`); proteger páginas
  con `requireRole(...)` en el server component, no hay middleware.
- Mutaciones vía server actions en `src/lib/actions/`; los cobros y recargas
  usan `prisma.$transaction` y actualizan `Student.balanceCents` + crean
  `Transaction`. Mantener esa atomicidad.
- Estilo: Tailwind 4 con tokens en `src/app/globals.css` (`brand-*`, `crema`,
  `cacao`), tarjetas `rounded-3xl` con borde `border-cacao/8`, emojis como
  iconografía.
- Las recargas desde el portal de papás son simuladas (sin pasarela de pago).
