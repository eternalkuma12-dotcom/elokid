import { Link } from "@tanstack/react-router";
import { ChartNoAxesColumnIncreasing, GraduationCap, Map, Mic2 } from "lucide-react";
import { Fox } from "./Fox";

const items = [
  { to: "/ban-do-hoc", label: "Bản đồ học", icon: Map },
  { to: "/", label: "Luyện nói AI", icon: Mic2 },
  { to: "/bao-cao-tien-do", label: "Báo cáo tiến độ", icon: ChartNoAxesColumnIncreasing },
  { to: "/giao-vien", label: "Giáo viên", icon: GraduationCap },
] as const;

export function AppNavigation() {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 rounded-[1.75rem] border-4 border-card/80 bg-card/95 p-2 toy-shadow backdrop-blur-md sm:p-3 lg:flex-row lg:items-center lg:justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 self-start rounded-2xl px-2 py-1"
          aria-label="EloKid - Về trang luyện nói"
        >
          <span className="grid size-11 place-items-center overflow-hidden rounded-2xl bg-sun">
            <Fox mouth={0.2} className="mt-2 w-9" />
          </span>
          <span>
            <span className="block text-2xl font-extrabold leading-none text-primary">EloKid</span>
            <span className="hidden text-xs font-bold text-muted-foreground sm:block">
              Bé Luyện Nói Vui
            </span>
          </span>
        </Link>

        <nav
          className="grid w-full grid-cols-4 gap-1 rounded-2xl bg-secondary/70 p-1.5 lg:w-auto lg:min-w-[560px]"
          aria-label="Điều hướng chính"
        >
          {items.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              activeOptions={{ exact: true }}
              activeProps={{ className: "bg-card text-primary shadow-sm", "aria-current": "page" }}
              inactiveProps={{
                className: "text-muted-foreground hover:bg-card/60 hover:text-foreground",
              }}
              className="relative flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-xs font-extrabold transition-all duration-300 active:scale-[0.97] sm:gap-2 sm:px-3 sm:text-sm"
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
