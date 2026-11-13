# Tickets

Çoklu organizatörlü, eklenti tabanlı etkinlik bilet satış platformu (npm workspaces monorepo).

## Yapı

```
apps/
  web/            # Next.js 16 — vitrin + organizatör paneli
packages/
  ui-styles/      # @tickets/ui-styles — ortak Tailwind v4 teması
  ui/             # @tickets/ui — ortak shadcn/ui bileşenleri
```

## Kurulum

```bash
npm install                 # tüm workspace bağımlılıkları (kökte hoist edilir)
npm run dev -w web          # apps/web → http://localhost:3000
```

Demo: http://localhost:3000/ui-demo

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
