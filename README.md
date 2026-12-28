# EloKid — Bé Luyện Nói Vui

Tạo giao diện web-app học phát âm tiếng Việt tên là EloKid cho trẻ em 3-8 tuổi. Phong cách hoạt hình 2D tươi sáng (xanh dương nhạt, vàng ấm, cam). Gồm: tiêu đề 'EloKid - Bé Luyện Nói Vui' kèm thanh sao; bên trái là khung bật Webcam trực tiếp có vẽ điểm nhận diện vùng miệng và nhân vật chú cáo hoạt hình làm khẩu hình mẫu; bên phải là thẻ từ vựng kèm nút loa phát âm và nút Micro 'Bấm để nói' dùng Web Speech API tiếng Việt; phía dưới có mini-game chú cáo nhảy qua suối khi nói đúng.

EloKid là ứng dụng web giúp trẻ 3–8 tuổi luyện phát âm tiếng Việt. Ứng dụng được build
ra Cloudflare Workers. Dự án ban đầu được tạo bằng Lovable, nhưng phần phụ thuộc đó đã
được gỡ bỏ nên kho mã giờ chạy độc lập.

## Công nghệ

- Vite 8 + React 19 + TypeScript (chế độ strict)
- TanStack Start + TanStack Router (route theo tệp trong `src/routes/`)
- Tailwind CSS v4, Radix UI, component kiểu shadcn
- Build bằng Nitro nhắm tới Cloudflare Workers (preset `cloudflare-module`)
- Vitest + Testing Library

## Chạy trên máy

Cần có Node.js và npm.

```sh
git clone <this-repository-url>
cd p-innovation
npm install
npm run dev      # máy chủ dev tại http://localhost:8080
```

Các lệnh khác:

```sh
npm run build    # build bản production → .output/ (Cloudflare Worker)
npm run test     # chạy Vitest một lần
npm run lint     # ESLint
npm run format   # Prettier
```

## Triển khai (Cloudflare Workers)

```sh
npx wrangler login    # đăng nhập một lần, sẽ mở trình duyệt
npm run deploy        # vite build + wrangler deploy --name elokid
```

Chạy tại **https://elokid.eternalkuma12.workers.dev**. Tên worker được cố định là `elokid`
trong script `deploy`, nên mỗi lần triển khai lại đều cập nhật đúng Worker đó.

## Ghi chú

- Chưa có cơ sở dữ liệu; tiến độ được lưu trong trình duyệt bằng `localStorage`
  (`src/lib/progress.ts`).
- Xem [ARCHITECTURE.md](ARCHITECTURE.md) để biết sơ đồ route/component và
  [CLAUDE.md](CLAUDE.md) để biết quy ước đóng góp.
