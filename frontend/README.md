# MedikGet

Find which nearby pharmacies have a medicine in stock, compare price and distance, and
make one trip instead of five.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · yarn

## Getting started

```bash
yarn install
yarn dev        # http://localhost:3000
```

| Command          | What it does                                     |
| ---------------- | ------------------------------------------------ |
| `yarn dev`       | Start the dev server (Turbopack)                 |
| `yarn build`     | Production build                                 |
| `yarn start`     | Serve the production build                       |
| `yarn lint`      | ESLint (`eslint-config-next`)                    |
| `yarn typecheck` | Next.js route type generation and `tsc --noEmit` |
| `yarn test`      | Vitest unit tests                                |
| `yarn format`    | Prettier                                         |

Requires Node 20.9 or newer.

## Project layout

```
app/                      App Router pages and layouts
components/               Shared UI (ui/ = shadcn components)
lib/                      data.ts (seed data), search.ts (matching rules), store.tsx, utils.ts
hooks/ assets/ test/       Hooks, static assets, and Vitest tests
```

Each route folder has a server `page.tsx` that exports the page `metadata`, and a
`*-page.tsx` client component that holds the interactive page body.

## Demo data

There is no backend yet. All data lives in a client-side store (`lib/store.tsx`)
persisted to `localStorage` under the key `medikget-v1`. Demo accounts on `/login`:

- `customer@medikget.ng`
- `owner@medikget.ng`
- `admin@medikget.ng`

Admins can reset the demo data from the Operations page.
