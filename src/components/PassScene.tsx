export function PassScene() {
  return (
    <figure className="pass-scene">
      <svg viewBox="0 0 320 340" role="img" aria-label="暖居小屋，门前摆着鸡尾酒和桌游">
        <defs>
          <pattern id="pass-gingham" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#efc0b9" />
            <rect width="11" height="22" fill="#e5aba3" />
            <rect width="22" height="11" fill="#e5aba3" opacity="0.72" />
          </pattern>
          <clipPath id="pass-arch-clip">
            <path d="M48 292 V132 A112 112 0 0 1 272 132 V292 Z" />
          </clipPath>
        </defs>

        <g fill="#a93a28" opacity="0.9">
          <path d="M28 108 l2.4 6.4 6.4.8-4.8 4.8 1.6 6.4-5.6-3.2-5.6 3.2 1.6-6.4-4.8-4.8 6.4-.8z" />
          <path d="M292 102 v14 M285 109 h14" stroke="#a93a28" strokeWidth="1.8" fill="none" />
          <path d="M300 156 v10 M295 161 h10" stroke="#a93a28" strokeWidth="1.6" fill="none" />
          <path d="M22 176 v10 M17 181 h10" stroke="#a93a28" strokeWidth="1.6" fill="none" />
          <circle cx="36" cy="156" r="1.8" />
          <circle cx="286" cy="178" r="1.8" />
        </g>

        <g clipPath="url(#pass-arch-clip)">
          <rect x="48" y="20" width="224" height="272" fill="#f7e3ce" />
          <rect x="48" y="214" width="224" height="80" fill="url(#pass-gingham)" />
          <path d="M64 118 C108 90, 212 90, 256 118" fill="none" stroke="#a93a28" strokeWidth="1.8" />
          <polygon points="78,108 90,104 87,124" fill="#a93a28" />
          <polygon points="102,100 116,97 111,119" fill="#e2b15a" />
          <polygon points="128,96 142,94 137,116" fill="#8eaa78" />
          <polygon points="154,94 168,94 161,116" fill="#a93a28" />
          <polygon points="180,96 194,98 188,118" fill="#e2b15a" />
          <polygon points="206,100 220,104 212,122" fill="#8eaa78" />
          <polygon points="230,108 242,113 232,128" fill="#a93a28" />

          <rect x="214" y="118" width="16" height="34" fill="#a93a28" />
          <rect x="210" y="114" width="24" height="8" rx="2" fill="#c9844a" />
          <polygon points="96,154 160,98 224,154" fill="#a93a28" />
          <rect x="108" y="150" width="104" height="86" fill="#f0c56d" stroke="#a93a28" strokeWidth="2.6" />
          <circle cx="160" cy="134" r="10" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.2" />
          <path d="M160 125 v18 M151 134 h18" stroke="#a93a28" strokeWidth="1.4" />
          <rect x="120" y="170" width="26" height="24" rx="2" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.2" />
          <path d="M133 170 v24 M120 182 h26" stroke="#a93a28" strokeWidth="1.4" />
          <rect x="174" y="170" width="26" height="24" rx="2" fill="#f7e3ce" stroke="#a93a28" strokeWidth="2.2" />
          <path d="M187 170 v24 M174 182 h26" stroke="#a93a28" strokeWidth="1.4" />

          <path d="M142 236 V190 a18 18 0 0 1 36 0 V236 Z" fill="#a93a28" />
          <path d="M149 232 V196 a11 11 0 0 1 22 0 V232" fill="none" stroke="#f0c56d" strokeWidth="1.8" />
          <circle cx="170" cy="214" r="2.2" fill="#f6d48a" />
          <rect x="148" y="234" width="24" height="6" rx="2" fill="#c9844a" />

          <g stroke="#a93a28" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M72 214 h34 l-6 20 h-22 z" fill="#f4d7c4" />
            <path d="M89 234 v20" />
            <path d="M80 256 h18" />
            <path d="M75 210 c6-12 20-12 25 2" />
          </g>
          <circle cx="80" cy="210" r="4.5" fill="#8eaa78" stroke="#a93a28" strokeWidth="1.4" />
          <path d="M100 214 a8 8 0 0 0-12-6" fill="#f0c56d" stroke="#a93a28" strokeWidth="1.4" />

          <rect x="196" y="236" width="24" height="24" rx="5" fill="#e2b15a" stroke="#a93a28" strokeWidth="1.8" transform="rotate(-12 208 248)" />
          <circle cx="204" cy="244" r="1.7" fill="#a93a28" />
          <circle cx="214" cy="254" r="1.7" fill="#a93a28" />
          <circle cx="209" cy="249" r="1.7" fill="#a93a28" />
          <g transform="rotate(14 232 246)">
            <rect x="218" y="224" width="24" height="34" rx="3" fill="#fffdf9" stroke="#a93a28" strokeWidth="1.7" />
            <text x="223" y="237" fill="#3a241c" fontSize="9" fontFamily="serif">A</text>
            <path d="M230 244 c0-4 5-4 5 0 0 3-5 7-5 7s-5-4-5-7c0-4 5-4 5 0z" fill="#a93a28" />
          </g>
          <path d="M156 258 c0-5 8-5 8 0 0 4-8 9-8 9s-8-5-8-9c0-5 8-5 8 0z" fill="#a93a28" />
        </g>

        <path
          d="M48 292 V132 A112 112 0 0 1 272 132 V292 Z"
          fill="none"
          stroke="#a93a28"
          strokeWidth="2.6"
        />

        <g transform="rotate(12 236 268)">
          <circle cx="236" cy="268" r="34" fill="#fff8f1" stroke="#a93a28" strokeWidth="1.6" strokeDasharray="3 2.4" />
          <circle cx="236" cy="268" r="28" fill="none" stroke="#a93a28" strokeWidth="1" />
          <path d="M236 252 c0-3.2 4.6-3.2 4.6 0 0 2.6-4.6 5.6-4.6 5.6s-4.6-3-4.6-5.6c0-3.2 4.6-3.2 4.6 0z" fill="#a93a28" />
          <text x="236" y="272" textAnchor="middle" fill="#a93a28" fontSize="8.5" fontFamily="serif" letterSpacing="0.8">ADMIT</text>
          <text x="236" y="283" textAnchor="middle" fill="#a93a28" fontSize="8.5" fontFamily="serif" letterSpacing="0.8">ONE</text>
        </g>
      </svg>
      <figcaption>See you at 2160 Windsor Way.</figcaption>
    </figure>
  );
}
