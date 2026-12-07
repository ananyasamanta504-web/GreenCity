export default function GlobalHeroIllustration() {
  return (
    <figure className="relative mx-auto w-full max-w-xl select-none">
      <svg
        viewBox="0 0 640 480"
        className="h-auto w-full drop-shadow-xl"
        role="img"
        aria-label="Illustration of a sustainable Earth featuring renewable wind turbines, solar panels, electric rail, green buildings, forests, rivers, oceans, and flying birds"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="65%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#DCFCE7" />
          </linearGradient>
          <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
          <linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Sky Backdrop */}
        <rect x="16" y="16" width="608" height="448" rx="36" fill="url(#skyGrad)" />

        {/* Radiant Sun */}
        <circle cx="515" cy="96" r="40" fill="url(#sunGrad)" opacity="0.92" />
        <circle cx="515" cy="96" r="56" fill="#FDE047" opacity="0.22" className="animate-float-slow" />

        {/* Soft Clouds */}
        <g fill="#FFFFFF" opacity="0.88" className="animate-float-slow">
          <ellipse cx="145" cy="90" rx="46" ry="18" />
          <ellipse cx="172" cy="83" rx="30" ry="18" />
          <ellipse cx="360" cy="70" rx="42" ry="15" />
          <ellipse cx="388" cy="66" rx="26" ry="14" />
        </g>

        {/* Biodiversity: Migrating Birds */}
        <g stroke="#14532D" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M230 112 Q238 103 246 112 Q254 103 262 112" />
          <path d="M268 95 Q274 88 280 95 Q286 88 292 95" />
          <path d="M196 128 Q202 121 208 128 Q214 121 220 128" />
        </g>

        {/* Distant Rolling Green Hills */}
        <path d="M16 320 Q160 245 320 295 T624 275 L624 464 L16 464 Z" fill="#86EFAC" opacity="0.65" />

        {/* Central Earth Globe */}
        <g transform="translate(320, 278)">
          <circle cx="0" cy="0" r="142" fill="url(#oceanGrad)" stroke="#FFFFFF" strokeWidth="6" />
          {/* Continents */}
          <path
            d="M-92 -65 C-55 -95, -10 -80, 10 -45 C30 -15, -5 25, -42 35 C-75 45, -105 5, -92 -65 Z"
            fill="url(#landGrad)"
          />
          <path
            d="M35 -85 C80 -75, 118 -35, 105 15 C92 55, 42 75, 15 45 C-5 20, 12 -45, 35 -85 Z"
            fill="#16A34A"
          />
          <path
            d="M-55 58 C-25 48, 22 65, 30 98 C10 122, -48 118, -68 90 C-75 78, -68 62, -55 58 Z"
            fill="#15803D"
          />
          {/* Winding River */}
          <path
            d="M42 -58 Q62 -20 45 12 T62 65"
            stroke="#7DD3FC"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        {/* Sustainable Green City Buildings (Left of Globe) */}
        <g>
          <rect x="64" y="255" width="46" height="105" rx="6" fill="#14532D" />
          <rect x="116" y="222" width="54" height="138" rx="6" fill="#065F46" />
          {/* Rooftop gardens */}
          <path d="M64 255 Q87 242 110 255 Z" fill="#10B981" />
          <path d="M116 222 Q143 206 170 222 Z" fill="#34D399" />
          {/* Solar Roof Panels */}
          <polygon points="122,216 164,216 158,205 128,205" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.5" />
          {/* Lit Green Windows */}
          <g fill="#DCFCE7" opacity="0.9">
            <rect x="74" y="270" width="9" height="11" rx="1.5" />
            <rect x="91" y="270" width="9" height="11" rx="1.5" />
            <rect x="74" y="292" width="9" height="11" rx="1.5" />
            <rect x="91" y="292" width="9" height="11" rx="1.5" />
            <rect x="127" y="240" width="10" height="12" rx="1.5" />
            <rect x="148" y="240" width="10" height="12" rx="1.5" />
            <rect x="127" y="264" width="10" height="12" rx="1.5" />
            <rect x="148" y="264" width="10" height="12" rx="1.5" />
            <rect x="127" y="288" width="10" height="12" rx="1.5" />
            <rect x="148" y="288" width="10" height="12" rx="1.5" />
          </g>
        </g>

        {/* Wind Turbines (Right of Globe) */}
        <g>
          {/* Turbine 1 */}
          <line x1="510" y1="340" x2="510" y2="210" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(510, 210)">
            <g className="animate-spin-slow">
              <path d="M0 0 L-5 -42 L5 -42 Z" fill="#FFFFFF" />
              <path d="M0 0 L38 20 L33 28 Z" fill="#FFFFFF" />
              <path d="M0 0 L-38 20 L-33 28 Z" fill="#FFFFFF" />
            </g>
            <circle cx="0" cy="0" r="5" fill="#14532D" />
          </g>
          {/* Turbine 2 */}
          <line x1="562" y1="352" x2="562" y2="250" stroke="#F8FAFC" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(562, 250)">
            <g className="animate-spin-slow">
              <path d="M0 0 L-4 -32 L4 -32 Z" fill="#FFFFFF" />
              <path d="M0 0 L28 15 L24 22 Z" fill="#FFFFFF" />
              <path d="M0 0 L-28 15 L-24 22 Z" fill="#FFFFFF" />
            </g>
            <circle cx="0" cy="0" r="4" fill="#14532D" />
          </g>
        </g>

        {/* Foreground Eco Terrain, Forest & Electric Transit */}
        <path d="M16 365 Q190 330 350 368 T624 352 L624 464 L16 464 Z" fill="#DCFCE7" />
        <path d="M16 392 Q210 356 430 398 T624 385 L624 464 L16 464 Z" fill="#10B981" opacity="0.28" />

        {/* Solar Panel Array */}
        <g transform="translate(465, 368)">
          <polygon points="0,24 68,24 58,4 10,4" fill="#0369A1" stroke="#BAE6FD" strokeWidth="2" />
          <line x1="25" y1="4" x2="21" y2="24" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="45" y1="4" x2="47" y2="24" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="6" y1="14" x2="63" y2="14" stroke="#7DD3FC" strokeWidth="1.5" />
        </g>

        {/* Forest Trees */}
        <g>
          <rect x="44" y="346" width="8" height="28" fill="#78350F" />
          <circle cx="48" cy="332" r="22" fill="#15803D" />
          <rect x="190" y="352" width="7" height="24" fill="#78350F" />
          <circle cx="193.5" cy="340" r="18" fill="#16A34A" />
          <rect x="576" y="358" width="7" height="24" fill="#78350F" />
          <circle cx="579.5" cy="345" r="19" fill="#14532D" />
        </g>

        {/* Clean Electric Rail / Transit Track */}
        <g>
          <path d="M40 422 Q320 400 600 422" stroke="#14532D" strokeWidth="4" fill="none" />
          {/* Electric Tram/Train */}
          <rect x="238" y="392" width="150" height="28" rx="12" fill="#FFFFFF" stroke="#14532D" strokeWidth="2.5" />
          <rect x="252" y="399" width="24" height="11" rx="3" fill="#BAE6FD" />
          <rect x="284" y="399" width="24" height="11" rx="3" fill="#BAE6FD" />
          <rect x="316" y="399" width="24" height="11" rx="3" fill="#BAE6FD" />
          <rect x="348" y="399" width="24" height="11" rx="3" fill="#BAE6FD" />
          <line x1="242" y1="414" x2="384" y2="414" stroke="#10B981" strokeWidth="3" />
        </g>
      </svg>
    </figure>
  );
}
