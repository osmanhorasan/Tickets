# @tickets/ui-styles

Monorepo'daki tüm uygulamalar için ortak Tailwind CSS v4 teması:
**"Kadife & Altın" (Velvet & Gold)** — özgün marka kimliği.

- Primary: kadife bordosu `#70263b` (light) / şampanya altını `#d4a94e` (dark)
- Nötrler: sıcak krem `#fbf7f1` zemin, espresso `#1b1410` dark
- Marka paletleri: `wine-*` (ana), `gold-*` (vurgu), `petrol-*` ve `terra-*` (kategori), `espresso-*` (sıcak koyu)
- shadcn/ui semantic token'ları + `@custom-variant dark` + `tw-animate-css`

## Yeni bir app'e kurulum (Next.js 16)

1. Bağımlılıklar:

```bash
npm install -D tailwindcss @tailwindcss/turbopack --workspace=apps/<app-adi>
npm install @tickets/ui-styles @tickets/ui --workspace=apps/<app-adi>
```

2. `next.config.ts`:

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";

const monorepoRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../.."
);

export default {
  transpilePackages: ["@tickets/ui"],
  turbopack: {
    root: monorepoRoot,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};
```

3. `globals.css`:

```css
@import "tailwindcss";
@import "@tickets/ui-styles/theme.css";

@source "../../../../packages/ui/src"; /* derinliğe göre ayarlayın */
```

4. `tsconfig.json` paths (shadcn CLI alias çözümü için):

```json
"paths": {
  "@/*": ["./src/*"],
  "@tickets/ui/*": ["../../packages/ui/src/*"]
}
```

## shadcn bileşeni ekleme

`apps/web` dizininden çalıştırın — `components.json` alias'ları
bileşenleri otomatik olarak `packages/ui/src/components/` içine yazar:

```bash
cd apps/web
npx shadcn@latest add dialog
```

Yeni bileşen Radix bağımlılığı gerektirirse `--workspace=@tickets/ui`
ile kurun.

## Notlar

- `@import "tailwindcss"` her app'in kendi css'inde kalmalı — Tailwind v4
  kaynak taramayı o dosyanın dizinine göre yapar.
- Tailwind v4'te `tailwind.config.js` yoktur; tema `src/theme.css`
  içindeki `@theme` bloklarıyla yönetilir.
- Dark mode `.dark` sınıfıyla çalışır (`<html class="dark">` veya
  next-themes ile).
