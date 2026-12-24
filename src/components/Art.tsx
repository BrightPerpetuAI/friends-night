type ArtProps = { kind: string };

const stroke = "#E8C28A";

function LineArt({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 72 72" width="48" height="48" aria-hidden="true" fill="none" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export function DrinkArt({ kind }: ArtProps) {
  switch (kind) {
    case "mojito":
      return (
        <LineArt>
          <path d="M28 16h16l-2 28c-.2 4-3 7-6 7s-5.8-3-6-7L28 16z" />
          <path d="M30 28h12" />
          <path d="M34 12c2 3 2 3 4 0M38 13c1.4 2.4 1.4 2.4 3 0" />
          <path d="M33 54h6" />
        </LineArt>
      );
    case "gin":
      return (
        <LineArt>
          <path d="M26 18h20l-6 16H32L26 18z" />
          <path d="M36 34v16" />
          <path d="M30 54h12" />
          <circle cx="46" cy="20" r="3" />
        </LineArt>
      );
    case "sour":
      return (
        <LineArt>
          <path d="M22 28h28c-2 10-8 16-14 16S24 38 22 28z" />
          <path d="M36 44v8" />
          <path d="M29 56h14" />
          <path d="M44 18c4 2 6 6 5 10" />
        </LineArt>
      );
    case "oldfashioned":
      return (
        <LineArt>
          <path d="M24 24h24v22c0 4-4 8-8 8h-8c-4 0-8-4-8-8V24z" />
          <path d="M28 34h16" />
          <path d="M42 20c6 1 8 6 4 10" />
        </LineArt>
      );
    case "negroni":
      return (
        <LineArt>
          <path d="M24 26h24v18c0 5-4 9-9 9h-6c-5 0-9-4-9-9V26z" />
          <path d="M30 36h12" />
          <circle cx="46" cy="22" r="4" />
          <path d="M46 18v8M42 22h8" />
        </LineArt>
      );
    case "aperol":
      return (
        <LineArt>
          <path d="M27 18h18l-5 16c-1 4-3 6-4 6s-3-2-4-6L27 18z" />
          <path d="M36 40v12" />
          <path d="M29 56h14" />
          <circle cx="33" cy="28" r="0.8" fill={stroke} />
          <circle cx="39" cy="31" r="0.8" fill={stroke} />
        </LineArt>
      );
    case "ume":
      return (
        <LineArt>
          <path d="M29 16h14l-1.5 30c-.2 4-2.5 7-5.5 7s-5.3-3-5.5-7L29 16z" />
          <circle cx="36" cy="34" r="4" />
          <path d="M33 54h6" />
        </LineArt>
      );
    case "mocktail":
      return (
        <LineArt>
          <path d="M24 22h24L36 40 24 22z" />
          <path d="M36 40v12" />
          <path d="M28 56h16" />
          <path d="M40 16c3 3 7 3 10 0" />
        </LineArt>
      );
    default:
      return (
        <LineArt>
          <path d="M26 18h20l-6 16H32L26 18z" />
          <path d="M36 34v16M30 54h12" />
        </LineArt>
      );
  }
}

export function GameArt({ kind }: ArtProps) {
  if (kind === "poker") {
    return (
      <LineArt>
        <rect x="22" y="16" width="20" height="30" rx="2" transform="rotate(-10 32 31)" />
        <rect x="30" y="20" width="20" height="30" rx="2" />
        <path d="M40 30v4M38 32h4" />
      </LineArt>
    );
  }
  if (kind === "uno") {
    return (
      <LineArt>
        <rect x="20" y="18" width="22" height="32" rx="2" transform="rotate(-8 31 34)" />
        <rect x="30" y="18" width="22" height="32" rx="2" />
        <path d="M37 30h8c2 0 3 1 3 2.5S47 35 45 35h-6M39 35c3 0 5 1 5 3s-2 3-5 3h-7" />
      </LineArt>
    );
  }
  if (kind === "codenames") {
    return (
      <LineArt>
        <rect x="16" y="18" width="40" height="36" rx="2" />
        <path d="M16 30h40M16 42h40M29 18v36M43 18v36" />
      </LineArt>
    );
  }
  if (kind === "chess") {
    return (
      <LineArt>
        <path d="M36 16c4 0 6 3 6 6 0 2-1 3-2 4 4 1 6 4 6 8v4H26v-4c0-4 2-7 6-8-1-1-2-2-2-4 0-3 2-6 6-6z" />
        <path d="M28 50h16M26 56h20" />
      </LineArt>
    );
  }
  if (kind === "xiangqi") {
    return (
      <LineArt>
        <circle cx="36" cy="34" r="14" />
        <path d="M30 34h12M36 28v12" />
        <path d="M24 56h24" />
      </LineArt>
    );
  }
  if (kind === "catan") {
    return (
      <LineArt>
        <path d="M36 14 54 24v18L36 56 18 42V24z" />
        <path d="M36 14v42M18 24l18 10 18-10M18 42l18-8 18 8" />
      </LineArt>
    );
  }
  return (
    <LineArt>
      <rect x="22" y="16" width="28" height="40" rx="2" />
      <path d="M30 28h12M30 36h12M30 44h8" />
    </LineArt>
  );
}

export function HouseKey() {
  return (
    <svg viewBox="0 0 72 72" width="36" height="36" aria-hidden="true" fill="none" stroke="#F2C57C" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="28" cy="28" r="10" />
      <path d="M36 34h22M50 34v6M58 34v4" />
    </svg>
  );
}

export function CocktailPair({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 72 72" className={side} aria-hidden="true" fill="none" stroke="#E8C28A" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16h28L36 38 22 16z" />
      <path d="M36 38v16M28 58h16" />
    </svg>
  );
}

export function SlotArt() {
  return (
    <svg viewBox="0 0 72 72" width="48" height="48" aria-hidden="true" fill="none" stroke="#E8C28A" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <rect x="16" y="18" width="40" height="38" rx="2" />
      <path d="M16 30h40M28 14v8M44 14v8" />
      <path d="M36 40c4 0 7 2 7 5 0 4-3 6-7 8-4-2-7-4-7-8 0-3 3-5 7-5z" />
    </svg>
  );
}
