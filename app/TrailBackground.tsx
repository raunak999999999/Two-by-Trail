"use client";

export default function TrailBackground({ darkMode }: { darkMode: boolean }) {
  const strokeColor = darkMode ? "#C9A24D" : "#065F46";
  const trailColor = darkMode ? "#C9A24D" : "#065F46";
  const glowStyle = darkMode
    ? "radial-gradient(ellipse 75% 45% at 50% 42%, rgba(201,162,77,0.22), rgba(6,95,70,0.12) 55%, transparent 80%)"
    : "radial-gradient(ellipse 75% 45% at 50% 42%, rgba(201,162,77,0.28), rgba(6,95,70,0.08) 55%, transparent 80%)";

  const ridgeFar = darkMode ? "#1E302B" : "#D6E2DB";
  const ridgeMid = darkMode ? "#192622" : "#BDCEC4";
  const ridgeNear = darkMode ? "#141D1A" : "#9BB5A6";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 md:left-68 overflow-hidden z-0 transition-colors duration-300"
    >
      {/* Horizon golden haze */}
      <div className="absolute inset-0" style={{ background: glowStyle }} />

      {/* Topographic contour lines + dotted trail + compass rose */}
      <svg
        className={`absolute inset-0 w-full h-full ${
          darkMode ? "opacity-[0.14]" : "opacity-[0.11]"
        }`}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Topographic Contours (top-left & upper-right) */}
        <g stroke={strokeColor} strokeWidth="1.2">
          <path d="M-80,180 C120,120 260,260 440,180 C580,115 690,40 820,70" />
          <path d="M-60,240 C140,170 290,320 470,235 C630,160 760,70 900,110" />
          <path d="M-40,305 C160,225 320,380 510,295 C680,215 820,120 980,160" />
          <path d="M-20,375 C185,285 350,435 550,350 C725,275 880,170 1050,215" />

          <path d="M980,-40 C1060,90 1200,150 1320,110 C1390,85 1440,60 1500,90" />
          <path d="M920,-20 C1020,130 1190,210 1340,160 C1420,135 1460,110 1520,145" />
          <path d="M860,10 C980,175 1170,275 1350,215 C1440,185 1480,165 1540,200" />
          <path d="M110,640 C260,590 420,700 590,640 C740,590 880,690 1060,645 C1210,605 1340,680 1500,640" />
          <path d="M90,710 C250,655 430,770 610,705 C770,645 920,750 1100,705 C1250,665 1370,740 1510,700" />
        </g>

        {/* Subtle Coordinate Crosshairs */}
        <g stroke={strokeColor} strokeWidth="1" opacity="0.65">
          <path d="M210,120 h14 M217,113 v14" />
          <path d="M1140,280 h14 M1147,273 v14" />
          <path d="M360,500 h12 M366,494 v12" />
          <path d="M1040,560 h12 M1046,554 v12" />
        </g>

        {/* Playful Dotted Trail Route & Map Pins */}
        <path
          d="M120,620 C240,540 310,430 430,455 C560,480 610,330 760,340 C910,350 970,480 1120,445 C1220,422 1280,320 1370,295"
          stroke={trailColor}
          strokeWidth="1.8"
          strokeDasharray="6 8"
          strokeLinecap="round"
        />

        {/* Route Pins */}
        <g fill={trailColor}>
          <circle cx="290" cy="492" r="4.5" />
          <circle cx="290" cy="492" r="9" fill="none" stroke={trailColor} strokeWidth="1.2" opacity="0.55" />
          <circle cx="1120" cy="445" r="4.5" />
          <circle cx="1120" cy="445" r="9" fill="none" stroke={trailColor} strokeWidth="1.2" opacity="0.55" />
        </g>

        {/* Compass Rose (Top Right) */}
        <g
          transform="translate(1285 155)"
          stroke={strokeColor}
          fill={strokeColor}
          opacity="0.75"
        >
          <circle cx="0" cy="0" r="68" fill="none" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="56" fill="none" strokeWidth="0.8" strokeDasharray="3 4" />
          <line x1="0" y1="-80" x2="0" y2="80" strokeWidth="1" />
          <line x1="-80" y1="0" x2="80" y2="0" strokeWidth="1" />
          <line x1="-54" y1="-54" x2="54" y2="54" strokeWidth="0.8" opacity="0.6" />
          <line x1="54" y1="-54" x2="-54" y2="54" strokeWidth="0.8" opacity="0.6" />
          <polygon points="0,-64 8,-10 0,0 -8,-10" opacity="0.85" />
          <polygon points="0,64 8,10 0,0 -8,10" fill="none" strokeWidth="1" />
          <polygon points="64,0 10,8 0,0 10,-8" fill="none" strokeWidth="1" />
          <polygon points="-64,0 -10,8 0,0 -10,-8" fill="none" strokeWidth="1" />
          <circle cx="0" cy="0" r="4" />
          <text x="0" y="-88" textAnchor="middle" fontSize="13" fontFamily="monospace" stroke="none">
            N
          </text>
          <text x="0" y="99" textAnchor="middle" fontSize="13" fontFamily="monospace" stroke="none">
            S
          </text>
          <text x="93" y="5" textAnchor="middle" fontSize="13" fontFamily="monospace" stroke="none">
            E
          </text>
          <text x="-93" y="5" textAnchor="middle" fontSize="13" fontFamily="monospace" stroke="none">
            W
          </text>
        </g>
      </svg>

      {/* Layered Misty Mountain Silhouettes */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full h-[46vh] min-h-[260px]"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
      >
        {/* Far ridge */}
        <path
          fill={ridgeFar}
          d="M0,250 L90,205 L185,228 L295,155 L410,205 L535,140 L655,210 L790,150 L925,215 L1055,145 L1185,195 L1310,130 L1440,185 L1440,420 L0,420 Z"
        />
        {/* Mid ridge */}
        <path
          fill={ridgeMid}
          d="M0,305 L110,255 L240,285 L365,215 L505,275 L640,220 L770,290 L910,225 L1045,270 L1180,210 L1320,270 L1440,235 L1440,420 L0,420 Z"
        />
        {/* Near ridge */}
        <path
          fill={ridgeNear}
          d="M0,350 L145,305 L285,340 L435,285 L595,335 L745,295 L895,345 L1065,295 L1225,340 L1355,310 L1440,335 L1440,420 L0,420 Z"
        />
      </svg>
    </div>
  );
}