type ArtProps = { kind: string };

function Glass({ liquid, garnish }: { liquid: string; garnish?: string }) {
  return (
    <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
      <ellipse cx="36" cy="60" rx="14" ry="4" fill="#f0d2c4" />
      <path d="M24 16h24l-4 34c-.4 4-4 7-8 7s-7.6-3-8-7L24 16z" fill="#fff" stroke="#e7c2b2" strokeWidth="2" />
      <path d="M27 30h18l-2.4 20c-.3 3-3 5-6.6 5s-6.3-2-6.6-5L27 30z" fill={liquid} />
      {garnish ? <circle cx="46" cy="22" r="5" fill={garnish} /> : null}
      <path d="M30 20c4 3 10 3 14 0" stroke="#fff" strokeWidth="2" fill="none" opacity="0.7" />
    </svg>
  );
}

export function DrinkArt({ kind }: ArtProps) {
  switch (kind) {
    case "mojito":
      return <Glass liquid="#b7e0b0" garnish="#7dae8e" />;
    case "gin":
      return <Glass liquid="#d7eef2" garnish="#f2cc8f" />;
    case "sour":
      return <Glass liquid="#f0c36a" garnish="#e07a5f" />;
    case "oldfashioned":
      return <Glass liquid="#c9844a" garnish="#9b4d5a" />;
    case "negroni":
      return <Glass liquid="#c4514a" garnish="#e07a5f" />;
    case "aperol":
      return <Glass liquid="#f0a15a" garnish="#f2cc8f" />;
    case "ume":
      return <Glass liquid="#f3d48a" garnish="#e07a5f" />;
    case "mocktail":
      return <Glass liquid="#f7c1d4" garnish="#7dae8e" />;
    case "pepsi":
      return <Glass liquid="#3d5c99" garnish="#c4514a" />;
    case "ginger":
      return <Glass liquid="#e7c56a" garnish="#8eaa78" />;
    case "genki":
      return <Glass liquid="#f4d7e4" garnish="#e7a0b8" />;
    case "c100":
      return <Glass liquid="#f0d36a" garnish="#e2b15a" />;
    default:
      return <Glass liquid="#f6c7b4" />;
  }
}

export function GameArt({ kind }: ArtProps) {
  if (kind === "poker" || kind === "uno" || kind === "codenames" || kind === "boom") {
    return (
      <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
        <rect x="16" y="14" width="28" height="40" rx="5" fill="#fff" stroke="#e7c2b2" transform="rotate(-12 30 34)" />
        <rect x="28" y="16" width="28" height="40" rx="5" fill="#fff7f2" stroke="#e07a5f" />
        <text x="42" y="40" textAnchor="middle" fontSize="16" fill="#9b4d5a">{kind === "uno" ? "U" : "A"}</text>
      </svg>
    );
  }
  if (kind === "chess" || kind === "xiangqi" || kind === "checkers" || kind === "gomoku" || kind === "flight") {
    return (
      <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
        <rect x="14" y="14" width="44" height="44" rx="8" fill="#f6e2c8" />
        <path d="M14 14h22v22H14zM36 36h22v22H36z" fill="#e7c2b2" />
        <circle cx="36" cy="30" r="8" fill={kind === "xiangqi" ? "#9b4d5a" : "#3c2a2e"} />
        <rect x="30" y="38" width="12" height="12" rx="3" fill={kind === "xiangqi" ? "#9b4d5a" : "#3c2a2e"} />
      </svg>
    );
  }
  if (kind === "catan") {
    return (
      <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
        <polygon points="36,12 56,24 56,46 36,58 16,46 16,24" fill="#f2cc8f" stroke="#c9844a" />
        <polygon points="36,22 48,29 48,43 36,50 24,43 24,29" fill="#7dae8e" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
      <circle cx="36" cy="36" r="18" fill="#f6c7b4" />
      <circle cx="30" cy="32" r="3" fill="#3c2a2e" />
      <circle cx="42" cy="32" r="3" fill="#3c2a2e" />
      <path d="M28 42c4 4 12 4 16 0" stroke="#3c2a2e" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function HouseKey() {
  return (
    <svg viewBox="0 0 72 72" width="46" height="46" aria-hidden="true">
      <circle cx="28" cy="28" r="12" fill="none" stroke="#fff8ee" strokeWidth="5" />
      <path d="M36 34l20 16" stroke="#fff8ee" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 44l6 2M46 50l6 2" stroke="#fff8ee" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function CocktailPair({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 72 72" className={side} aria-hidden="true">
      <path d="M22 16h28l-10 18v16h8v4H24v-4h8V34L22 16z" fill="#fff" stroke="#e07a5f" strokeWidth="2" />
      <path d="M26 20h20l-7 12H33L26 20z" fill="#f0a15a" />
    </svg>
  );
}

export function SlotArt() {
  return (
    <svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">
      <rect x="14" y="16" width="44" height="42" rx="10" fill="#fff" stroke="#f2cc8f" strokeWidth="2" />
      <rect x="14" y="16" width="44" height="12" rx="6" fill="#e07a5f" />
      <circle cx="26" cy="40" r="3" fill="#7dae8e" />
      <circle cx="36" cy="40" r="3" fill="#f2cc8f" />
      <circle cx="46" cy="40" r="3" fill="#e07a5f" />
    </svg>
  );
}
