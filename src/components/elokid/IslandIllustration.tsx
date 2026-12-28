import { LockKeyhole, Star } from "lucide-react";

type Props = { stage: 1 | 2 | 3; locked?: boolean };

export function IslandIllustration({ stage, locked = false }: Props) {
  return (
    <div
      className={`relative h-44 overflow-hidden rounded-2xl bg-sky ${locked ? "saturate-[0.55]" : ""}`}
      aria-hidden
    >
      <div className="absolute left-5 top-5 h-3 w-12 rounded-full bg-card/80" />
      <div className="absolute left-8 top-2 h-5 w-8 rounded-full bg-card/80" />
      <div className="absolute right-5 top-8 h-3 w-10 rounded-full bg-card/70" />
      <svg viewBox="0 0 300 180" className="absolute inset-0 size-full">
        <ellipse cx="150" cy="151" rx="126" ry="20" className="fill-water/65" />
        <path
          d="M48 124 Q70 83 150 82 Q230 83 252 124 L229 151 Q150 172 71 151 Z"
          className="fill-sun"
        />
        <ellipse cx="150" cy="113" rx="104" ry="43" className="fill-grass" />
        <path
          d="M65 119 Q150 150 235 119 L226 140 Q150 163 74 140 Z"
          className="fill-foreground/10"
        />
        <path
          d="M93 103 Q83 76 96 53"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          className="stroke-foreground/50"
        />
        <circle cx="96" cy="49" r="23" className="fill-grass" />
        <circle cx="79" cy="58" r="17" className="fill-grass" />
        <circle cx="111" cy="60" r="18" className="fill-grass" />
        <path
          d="M206 104 V48"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-foreground/60"
        />
        <path
          d="M209 49 Q232 42 242 56 Q229 67 209 62 Z"
          className={stage === 3 ? "fill-muted-foreground" : "fill-primary"}
        />
        <text
          x="220"
          y="59"
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          className="fill-card"
        >
          {stage}
        </text>
      </svg>

      {stage === 1 && (
        <div className="absolute left-1/2 top-[58px] flex -translate-x-1/2 items-end gap-2">
          {["A", "O", "U"].map((letter, index) => (
            <span
              key={letter}
              className={`grid place-items-center rounded-full border-4 border-card bg-sun font-extrabold text-sun-foreground ${index === 1 ? "size-14 text-3xl" : "size-11 text-2xl"}`}
            >
              {letter}
            </span>
          ))}
        </div>
      )}
      {stage === 2 && (
        <div className="absolute left-1/2 top-[57px] flex -translate-x-1/2 gap-1.5 rounded-2xl border-4 border-card bg-card px-3 py-2 text-2xl font-extrabold text-primary shadow-sm">
          <span>a</span>
          <span>à</span>
          <span>á</span>
          <span>ả</span>
          <span>ã</span>
          <span>ạ</span>
        </div>
      )}
      {stage === 3 && (
        <div className="absolute left-1/2 top-[55px] grid size-20 -translate-x-1/2 place-items-center rounded-full border-4 border-card bg-muted text-muted-foreground">
          <LockKeyhole className="size-9" />
        </div>
      )}
      {stage === 1 && (
        <Star className="absolute right-8 top-5 size-7 fill-sun text-sun-foreground" />
      )}
    </div>
  );
}
