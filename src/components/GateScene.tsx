export function GateScene({ open }: { open: boolean }) {
  return (
    <figure className={`gate-scene ${open ? "open" : ""}`}>
      <svg viewBox="0 0 440 470" role="img" aria-label="暖居小屋，门前摆着鸡尾酒和桌游">
        <defs>
          <pattern id="gingham" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect width="28" height="28" fill="#efc0b9" />
            <rect width="14" height="28" fill="#e5aba3" />
            <rect width="28" height="14" fill="#e5aba3" opacity="0.72" />
          </pattern>
          <clipPath id="arch-clip">
            <path d="M78 418 V198 A142 142 0 0 1 362 198 V418 Z" />
          </clipPath>
        </defs>

        <g fill="#a93a28" opacity="0.9">
          <path d="M48 168 l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z" />
          <path d="M392 156 v16 M384 164 h16" stroke="#a93a28" strokeWidth="2" fill="none" />
          <path d="M404 214 v12 M398 220 h12" stroke="#a93a28" strokeWidth="1.8" fill="none" />
          <path d="M42 248 v12 M36 254 h12" stroke="#a93a28" strokeWidth="1.8" fill="none" />
          <circle cx="58" cy="214" r="2.2" />
          <circle cx="386" cy="246" r="2.2" />
          <circle cx="70" cy="300" r="1.8" />
        </g>

        <g clipPath="url(#arch-clip)">
          <rect x="78" y="56" width="284" height="362" fill="#f7e3ce" />
          <rect x="78" y="292" width="284" height="130" fill="url(#gingham)" />
          <path d="M96 168 C150 132, 290 132, 344 168" fill="none" stroke="#a93a28" strokeWidth="2" />
          <polygon points="112,156 128,150 124,176" fill="#a93a28" />
          <polygon points="142,146 160,142 154,170" fill="#e2b15a" />
          <polygon points="176,140 194,138 188,166" fill="#8eaa78" />
          <polygon points="210,138 228,138 220,166" fill="#a93a28" />
          <polygon points="244,140 262,142 254,168" fill="#e2b15a" />
          <polygon points="278,146 296,150 286,174" fill="#8eaa78" />
          <polygon points="310,156 326,162 314,182" fill="#a93a28" />

          <rect x="292" y="168" width="22" height="46" fill="#a93a28" />
          <rect x="286" y="162" width="34" height="10" rx="2" fill="#c9844a" />
          <polygon points="132,214 220,142 308,214" fill="#a93a28" />
          <rect x="148" y="210" width="144" height="118" fill="#f0c56d" stroke="#a93a28" strokeWidth="3" />
          <circle cx="220" cy="188" r="13" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.5" />
          <path d="M220 176 v24 M208 188 h24" stroke="#a93a28" strokeWidth="1.6" />
          <rect x="164" y="236" width="36" height="34" rx="2" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.5" />
          <path d="M182 236 v34 M164 253 h36" stroke="#a93a28" strokeWidth="1.6" />
          <rect x="240" y="236" width="36" height="34" rx="2" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.5" />
          <path d="M258 236 v34 M240 253 h36" stroke="#a93a28" strokeWidth="1.6" />

          <path className="gate-glow" d="M196 328 V266 a24 24 0 0 1 48 0 V328 Z" fill="#ffe08a" />
          <g className="gate-door">
            <path d="M196 328 V266 a24 24 0 0 1 48 0 V328 Z" fill="#a93a28" />
            <path d="M205 322 V272 a15 15 0 0 1 30 0 V322" fill="none" stroke="#f0c56d" strokeWidth="2" />
            <circle cx="233" cy="298" r="2.6" fill="#f6d48a" />
          </g>
          <rect x="204" y="326" width="32" height="8" rx="2" fill="#c9844a" />

          <g stroke="#a93a28" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M108 292 h46 l-8 28 h-30 z" fill="#f4d7c4" />
            <path d="M131 320 v28" />
            <path d="M118 352 h26" />
            <path d="M112 286 c8-16 28-16 34 2" />
          </g>
          <circle cx="118" cy="286" r="6" fill="#8eaa78" stroke="#a93a28" strokeWidth="1.6" />
          <path d="M146 292 a10 10 0 0 0-16-8" fill="#f0c56d" stroke="#a93a28" strokeWidth="1.6" />

          <rect x="268" y="322" width="32" height="32" rx="6" fill="#e2b15a" stroke="#a93a28" strokeWidth="2.2" transform="rotate(-12 284 338)" />
          <circle cx="278" cy="332" r="2.2" fill="#a93a28" />
          <circle cx="292" cy="346" r="2.2" fill="#a93a28" />
          <circle cx="285" cy="339" r="2.2" fill="#a93a28" />
          <g transform="rotate(14 318 332)">
            <rect x="300" y="304" width="32" height="46" rx="3" fill="#fffdf9" stroke="#a93a28" strokeWidth="2" />
            <text x="307" y="321" fill="#3a241c" fontSize="11" fontFamily="serif">A</text>
            <path d="M316 330 c0-5 7-5 7 0 0 4-7 9-7 9s-7-5-7-9c0-5 7-5 7 0z" fill="#a93a28" />
          </g>
          <g transform="rotate(-10 336 340)">
            <rect x="318" y="312" width="32" height="46" rx="3" fill="#fffdf9" stroke="#a93a28" strokeWidth="2" />
            <text x="325" y="329" fill="#3a241c" fontSize="11" fontFamily="serif">A</text>
            <path d="M334 336 l-6 8 h12 z" fill="#3a241c" />
          </g>
          <path d="M214 352 c0-7 10-7 10 0 0 6-10 12-10 12s-10-6-10-12c0-7 10-7 10 0z" fill="#a93a28" />
        </g>

        <path
          d="M78 418 V198 A142 142 0 0 1 362 198 V418 Z"
          fill="none"
          stroke="#a93a28"
          strokeWidth="3.2"
        />
      </svg>
      <figcaption>Good drinks, good games, better company.</figcaption>
    </figure>
  );
}
