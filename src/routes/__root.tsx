import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppNavigation } from "../components/elokid/AppNavigation";
import { Fox } from "../components/elokid/Fox";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md rounded-3xl border-4 border-sun bg-card p-8 text-center toy-shadow">
        <div className="mx-auto mb-4 w-28">
          <Fox mouth={0.15} className="animate-bob" />
        </div>
        <h1 className="text-6xl font-extrabold text-primary">404</h1>
        <h2 className="mt-3 text-2xl font-extrabold text-foreground">Ôi, lạc đường rồi!</h2>
        <p className="mt-2 font-semibold text-muted-foreground">
          Trang bé tìm không có hoặc đã được chuyển đi nơi khác. Cùng chú Cáo quay về nhà nhé!
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-lg font-extrabold text-primary-foreground toy-shadow transition-transform active:translate-y-1"
          >
            Về trang chính
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md rounded-3xl border-4 border-sun bg-card p-8 text-center toy-shadow">
        <div className="mx-auto mb-4 w-28">
          <Fox mouth={0.1} className="animate-bob" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">Trang chưa tải được rồi</h1>
        <p className="mt-2 font-semibold text-muted-foreground">
          Có một chút trục trặc. Bé thử lại hoặc quay về trang chính cùng chú Cáo nhé!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-lg font-extrabold text-primary-foreground toy-shadow transition-transform active:translate-y-1"
          >
            Thử lại
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border-2 border-secondary bg-card px-6 py-3 text-lg font-extrabold text-foreground transition-transform active:translate-y-0.5"
          >
            Về trang chính
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "EloKid - Bé Luyện Nói Vui" },
      {
        name: "description",
        content: "Ứng dụng luyện phát âm tiếng Việt vui nhộn cho bé 3-8 tuổi",
      },
      { name: "author", content: "EloKid - Usu Thunder" },
      { property: "og:title", content: "EloKid - Bé Luyện Nói Vui" },
      {
        property: "og:description",
        content: "Ứng dụng luyện phát âm tiếng Việt vui nhộn cho bé 3-8 tuổi",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "EloKid - Usu Thunder" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen">
        <AppNavigation />
        <div key={pathname} className="animate-page-enter">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </div>
        <Toaster position="top-center" />
      </div>
    </QueryClientProvider>
  );
}
