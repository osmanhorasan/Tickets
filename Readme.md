# Tickets

Çoklu organizatörlü, eklenti tabanlı etkinlik bilet satış platformu (npm workspaces monorepo).

## Yapı

```
apps/
  web/            # Next.js 16 — vitrin + organizatör paneli (:3000)
  api/            # @tickets/api — Express + Prisma (PostgreSQL) (:3001)
packages/
  ui-styles/      # @tickets/ui-styles — ortak Tailwind v4 teması
  ui/             # @tickets/ui — ortak shadcn/ui bileşenleri
```

## API (apps/api)

Express + TypeScript + Prisma (PostgreSQL) + JWT auth + **generic CRUD engine**.

```bash
cp apps/api/.env.example apps/api/.env   # DATABASE_URL, JWT_SECRET doldur
docker compose up -d                     # Postgres + Redis
npm run db:push -w @tickets/api          # şemayı uygula
npm run dev:api                          # http://localhost:3001
npm run dev:all                          # web + api birlikte
```

## Generic CRUD engine

`src/core/` altındaki engine, `registry.ts`'teki her kaynak için 5 endpoint
üretir — dosya açmaya gerek yok:

| Metot | Endpoint | Not |
|---|---|---|
| GET | `/api/<kaynak>` | `?page&limit&sort=-createdAt&q=&<filtre>=` |
| GET | `/api/<kaynak>/:id` | tekil kayıt |
| POST | `/api/<kaynak>` | zod validation (Prisma şemasından otomatik) |
| PUT / PATCH | `/api/<kaynak>/:id` | tam / kısmi güncelleme |
| DELETE | `/api/<kaynak>/:id` | `deletedAt` set eder (soft) |

**Yeni kaynak eklemek:** 1) `prisma/schema/<model>.prisma` dosyası + `npm run db:push`,
2) `src/core/registry.ts`'e config bloğu. Hepsi bu.

```ts
{
  model: 'venue', path: 'venues',
  ops: { list: true, get: true, create: true, update: 'both', delete: 'soft' },
  auth: { read: 'public', write: ['ORGANIZER', 'ADMIN'] },
  ownerField: 'organizerId',          // satır-seviyesi sahiplik
  publicFields: ['id', 'name', 'city'],
  searchable: ['name', 'city'],
}
```

Kurallar: `auth` rol matrisi, `ownerField` sahiplik (non-ADMIN sadece
kendininki), `publicFields` allowlist, P2002→409 / P2025→404 otomatik.
Özel iş akışları (checkout, payment, checkin) `resources/` altında elle yazılır.

Prisma şeması: `apps/api/prisma/schema/` (model başına bir `.prisma` dosyası)

## Kurulum

```bash
npm install                 # tüm workspace bağımlılıkları (kökte hoist edilir)
npm run dev                 # apps/web → http://localhost:3000
```

Demo: http://localhost:3000/ui-demo

## Kök script'leri

| Komut | Açıklama |
|---|---|
| `npm run dev` | web geliştirme sunucusu |
| `npm run dev:web` | yalnız web |
| `npm run dev:api` | yalnız api (`apps/api` geldiğinde) |
| `npm run dev:all` | web + api birlikte (concurrently) |
| `npm run build` | tüm workspace'lerde build |
| `npm run lint` / `typecheck` | tüm workspace'ler |
| `npm run ui:add <bilesen>` | shadcn bileşeni ekle (`packages/ui`'ye yazar) |

## Yeni app'e ortak tema + UI ekleme

```bash
npm install -D tailwindcss @tailwindcss/turbopack --workspace=<app-adi>
npm install @tickets/ui-styles @tickets/ui --workspace=<app-adi>
```

Sonra `next.config.ts` (turbopack root + css loader + transpilePackages) ve
`globals.css` (`@import "tailwindcss"; @import "@tickets/ui-styles/theme.css"; @source ...`)
ayarları — detaylı reçete: `packages/ui-styles/README.md`

## shadcn bileşeni ekleme

```bash
cd apps/web
npx shadcn@latest add <bilesen>
```

Bileşen `packages/ui/src/components/` içine yazılır; tüm app'ler
`@tickets/ui/components/<bilesen>` ile kullanır.

## Kullanım

```tsx
import { Button } from "@tickets/ui/components/button";
import { Card } from "@tickets/ui/components/card";
import { cn } from "@tickets/ui/lib/utils";
```
