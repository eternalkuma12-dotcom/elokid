# EloKid — Bé Luyện Nói Vui

Tạo giao diện web-app học phát âm tiếng Việt tên là EloKid cho trẻ em 3-8 tuổi. Phong cách hoạt hình 2D tươi sáng (xanh dương nhạt, vàng ấm, cam). Gồm: tiêu đề 'EloKid - Bé Luyện Nói Vui' kèm thanh sao; bên trái là khung bật Webcam trực tiếp có vẽ điểm nhận diện vùng miệng và nhân vật chú cáo hoạt hình làm khẩu hình mẫu; bên phải là thẻ từ vựng kèm nút loa phát âm và nút Micro 'Bấm để nói' dùng Web Speech API tiếng Việt; phía dưới có mini-game chú cáo nhảy qua suối khi nói đúng.

EloKid is a Vietnamese pronunciation-learning web app for children aged 3–8. It is a
standalone project — Vite + React + TanStack Start + Tailwind CSS v4 — that builds to
Cloudflare Workers. (It was originally scaffolded with Lovable; that dependency has been
removed and the repo is now self-contained.)

## Tech stack

- Vite 8 + React 19 + TypeScript (strict)
- TanStack Start + TanStack Router (file-based routes in `src/routes/`)
- Tailwind CSS v4, Radix UI, shadcn-style components
- Nitro build targeting Cloudflare Workers (`cloudflare-module` preset)
- Vitest + Testing Library

## Development

Requires Node.js and npm.

```sh
git clone <this-repository-url>
cd p-innovation
npm install
npm run dev      # dev server on http://localhost:8080
```

Other scripts:

```sh
npm run build    # production build → .output/ (Cloudflare Worker)
npm run test     # Vitest once
npm run lint     # ESLint
npm run format   # Prettier
```

## Deploy (Cloudflare Workers)

```sh
npx wrangler login    # one-time, opens a browser
npm run deploy        # vite build + wrangler deploy --name elokid
```

Live at **https://elokid.eternalkuma12.workers.dev**. (The worker name is pinned to
`elokid` via the `deploy` script so repeat deploys update the same Worker.)

## Notes

- No database yet — all progress is stored in the browser via `localStorage`
  (`src/lib/progress.ts`).
- See [ARCHITECTURE.md](ARCHITECTURE.md) for the route/component map and
  [CLAUDE.md](CLAUDE.md) for contributor conventions.
