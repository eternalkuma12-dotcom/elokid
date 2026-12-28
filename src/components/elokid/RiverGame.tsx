import { Fox } from "./Fox";

export function RiverGame({
  crossed,
  jumping,
  word = "CÁ",
}: {
  crossed: boolean;
  jumping: boolean;
  word?: string;
}) {
  return (
    <section className="rounded-3xl border-4 border-secondary bg-card p-4 toy-shadow">
      <h2 className="mb-1 text-2xl font-extrabold text-foreground">Cáo nhảy qua suối</h2>
      <p className="mb-3 text-muted-foreground">
        Nói đúng chữ “{word}” để giúp chú cáo nhảy sang bờ bên kia!
      </p>
      <div className="relative h-48 overflow-hidden rounded-2xl bg-sky">
        <div className="absolute bottom-0 left-0 h-16 w-[38%] rounded-tr-3xl bg-grass" />
        <div className="absolute bottom-0 right-0 h-16 w-[38%] rounded-tl-3xl bg-grass" />
        <div className="absolute bottom-0 left-[38%] h-10 w-[24%] bg-water">
          <span className="absolute left-3 top-2 text-2xl">🐟</span>
          <span className="absolute right-4 top-4 text-xl">〰️</span>
        </div>
        <span className="absolute right-6 top-4 text-5xl" aria-hidden>
          🏁
        </span>
        <div
          className="absolute bottom-12 w-24 transition-all duration-1000 ease-in-out"
          style={{
            left: crossed ? "calc(100% - 8rem)" : "1.5rem",
            transform: jumping ? "translateY(-70px) rotate(-8deg)" : "none",
          }}
        >
          <Fox mouth={jumping || crossed ? 1 : 0} />
        </div>
        {crossed && (
          <p className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-sun px-4 py-1 text-xl font-extrabold text-sun-foreground">
            Giỏi quá! ⭐
          </p>
        )}
      </div>
    </section>
  );
}
