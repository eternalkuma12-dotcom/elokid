type Props = { mouth: number; className?: string };

/** Cartoon fox; `mouth` 0 = closed, 1 = wide open ("A"). */
export function Fox({ mouth, className }: Props) {
  const h = 4 + mouth * 22;
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Chú cáo">
      <path d="M40 70 L55 10 L90 55 Z" className="fill-fox" />
      <path d="M160 70 L145 10 L110 55 Z" className="fill-fox" />
      <path d="M52 58 L58 28 L78 52 Z" className="fill-foreground/70" />
      <path d="M148 58 L142 28 L122 52 Z" className="fill-foreground/70" />
      <ellipse cx="100" cy="105" rx="72" ry="65" className="fill-fox" />
      <path d="M100 85 C60 95 45 140 100 168 C155 140 140 95 100 85 Z" className="fill-card" />
      <ellipse cx="72" cy="92" rx="9" ry="11" className="fill-foreground" />
      <ellipse cx="128" cy="92" rx="9" ry="11" className="fill-foreground" />
      <circle cx="75" cy="88" r="3" className="fill-card" />
      <circle cx="131" cy="88" r="3" className="fill-card" />
      <ellipse cx="55" cy="118" rx="10" ry="6" className="fill-primary/40" />
      <ellipse cx="145" cy="118" rx="10" ry="6" className="fill-primary/40" />
      <ellipse cx="100" cy="112" rx="9" ry="6" className="fill-foreground" />
      <ellipse
        cx="100"
        cy={132 + h / 2}
        rx={10 + mouth * 6}
        ry={h / 2}
        className="fill-foreground transition-all duration-150"
      />
      {mouth > 0.3 && (
        <ellipse
          cx="100"
          cy={132 + h * 0.8}
          rx={7 + mouth * 3}
          ry={h / 5}
          className="fill-destructive/80"
        />
      )}
    </svg>
  );
}
