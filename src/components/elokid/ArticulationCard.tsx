import { Lightbulb } from "lucide-react";
import type { ArticulationKey } from "../../lib/lessons";

/**
 * 2D side-view tongue-placement diagrams for the hard-to-see consonants in stage 3.
 * MediaPipe only sees the outside of the mouth, so these inline SVGs show the parts
 * it cannot: tongue tip, palate, teeth and the airflow path.
 */

type Airflow = "mouth" | "nose" | "sides";

type SoundSpec = {
  sound: string;
  hint: string;
  /** Tongue-tip target in the 120×120 viewBox. */
  tip: { x: number; y: number };
  airflow: Airflow;
};

const SPECS: Record<ArticulationKey, SoundSpec[]> = {
  "L-N": [
    {
      sound: "L",
      hint: "Đầu lưỡi cong lên chạm vòm, hơi thoát hai bên lưỡi.",
      tip: { x: 74, y: 44 },
      airflow: "sides",
    },
    {
      sound: "N",
      hint: "Đầu lưỡi chạm chân răng trên, hơi đi ra bằng mũi.",
      tip: { x: 80, y: 48 },
      airflow: "nose",
    },
  ],
  "S-X": [
    {
      sound: "S",
      hint: "Cong lưỡi ra sau, luồng hơi mạnh và dài qua khe răng.",
      tip: { x: 70, y: 58 },
      airflow: "mouth",
    },
    {
      sound: "X",
      hint: "Lưỡi phẳng sát sau răng, luồng hơi nhẹ và ngắn hơn.",
      tip: { x: 84, y: 60 },
      airflow: "mouth",
    },
  ],
  "CH-TR": [
    {
      sound: "CH",
      hint: "Mặt lưỡi chạm phía trước vòm rồi bật hơi ra.",
      tip: { x: 80, y: 46 },
      airflow: "mouth",
    },
    {
      sound: "TR",
      hint: "Cong đầu lưỡi lên chạm sâu hơn trong vòm rồi bật ra.",
      tip: { x: 66, y: 44 },
      airflow: "mouth",
    },
  ],
  "D-GI-R": [
    {
      sound: "D",
      hint: "Đầu lưỡi chạm nhẹ chân răng, đọc êm như “dờ”.",
      tip: { x: 82, y: 50 },
      airflow: "mouth",
    },
    {
      sound: "GI",
      hint: "Giống âm D, lưỡi chạm nhẹ, hơi êm như “giờ”.",
      tip: { x: 82, y: 52 },
      airflow: "mouth",
    },
    {
      sound: "R",
      hint: "Đầu lưỡi rung nhẹ gần vòm, hơi mạnh hơn: “rrr”.",
      tip: { x: 72, y: 48 },
      airflow: "mouth",
    },
  ],
};

function MouthDiagram({ spec }: { spec: SoundSpec }) {
  const { tip, airflow } = spec;
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-28 w-full"
      role="img"
      aria-label={`Sơ đồ đặt lưỡi cho âm ${spec.sound}`}
    >
      {/* Mouth chamber */}
      <path
        d="M12 60 Q12 18 60 16 Q104 18 108 52 Q108 70 92 78 L92 96 Q60 108 28 96 L28 74 Q12 72 12 60 Z"
        fill="var(--secondary)"
        stroke="var(--border)"
        strokeWidth="2"
      />
      {/* Palate (roof) */}
      <path
        d="M30 40 Q60 26 96 44"
        fill="none"
        stroke="var(--muted-foreground)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Upper + lower teeth near the front (right) */}
      <rect x="90" y="50" width="7" height="10" rx="2" fill="var(--card)" stroke="var(--border)" />
      <rect x="90" y="74" width="7" height="10" rx="2" fill="var(--card)" stroke="var(--border)" />
      {/* Tongue */}
      <path
        d={`M30 92 Q30 74 50 74 Q66 74 ${tip.x} ${tip.y + 18} Q${tip.x + 8} ${tip.y + 8} ${tip.x} ${tip.y} Q${tip.x - 20} ${tip.y + 6} 40 94 Z`}
        fill="var(--fox)"
        opacity="0.9"
      />
      {/* Tongue-tip marker */}
      <circle
        cx={tip.x}
        cy={tip.y}
        r="5"
        fill="var(--primary)"
        stroke="var(--card)"
        strokeWidth="2"
      />
      {/* Nose (for nasal airflow) */}
      {airflow === "nose" && (
        <circle cx="100" cy="30" r="8" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
      )}
      {/* Airflow arrow */}
      <defs>
        <marker
          id={`arrow-${spec.sound}`}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill="var(--primary)" />
        </marker>
      </defs>
      {airflow === "nose" ? (
        <path
          d="M78 46 Q90 36 99 33"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          markerEnd={`url(#arrow-${spec.sound})`}
        />
      ) : airflow === "sides" ? (
        <path
          d="M70 52 Q96 58 112 54"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          markerEnd={`url(#arrow-${spec.sound})`}
        />
      ) : (
        <path
          d="M66 62 Q92 64 114 64"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          markerEnd={`url(#arrow-${spec.sound})`}
        />
      )}
    </svg>
  );
}

export function ArticulationCard({ articulationKey }: { articulationKey: ArticulationKey }) {
  const specs = SPECS[articulationKey];
  return (
    <section
      className="w-full rounded-3xl border-4 border-secondary bg-card p-4 text-left toy-shadow"
      aria-label="Sơ đồ đặt lưỡi"
    >
      <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-foreground">
        <Lightbulb className="size-5 shrink-0 text-primary" /> Mẹo đặt lưỡi
      </h3>
      <div className={`grid gap-3 ${specs.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {specs.map((spec) => (
          <div key={spec.sound} className="rounded-2xl bg-secondary/40 p-3">
            <div className="mb-1 flex items-center gap-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sun text-lg font-extrabold text-sun-foreground">
                {spec.sound}
              </span>
              <MouthDiagram spec={spec} />
            </div>
            <p className="text-sm font-semibold leading-snug text-muted-foreground">{spec.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
