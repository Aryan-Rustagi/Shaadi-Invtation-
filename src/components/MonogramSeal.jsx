import { useId } from 'react';

// Subtle engraved circular gold wax-seal crest for S&V (Udaipur stationery monogram)
export default function MonogramSeal({ size = 84, variant = 'dark', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `seal-gold-${uid}`;
  const bevelId = `seal-bevel-${uid}`;
  const isLightCard = variant === 'light';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      aria-label="S and V royal monogram seal"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={gradId} x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLightCard ? '#E2BD6B' : '#FFF4CF'} />
            <stop offset="38%" stopColor="#C9A34E" />
            <stop offset="72%" stopColor="#9A7120" />
            <stop offset="100%" stopColor={isLightCard ? '#D7AE54' : '#F0D896'} />
          </linearGradient>
          <radialGradient id={bevelId} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={isLightCard ? '#7A1A29' : '#6A1422'} />
            <stop offset="68%" stopColor={isLightCard ? '#4A0D18' : '#3C0912'} />
            <stop offset="100%" stopColor="#22050A" />
          </radialGradient>
        </defs>

        {/* Outer wax-stamped soft ring */}
        <circle
          cx="60"
          cy="60"
          r="56"
          fill={`url(#${bevelId})`}
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
          strokeOpacity="0.88"
        />

        {/* Delicate beaded rim ticks */}
        <circle
          cx="60"
          cy="60"
          r="51"
          stroke={`url(#${gradId})`}
          strokeWidth="0.9"
          strokeDasharray="1.8 4.2"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />

        {/* Inner engraved ring */}
        <circle
          cx="60"
          cy="60"
          r="44.5"
          stroke={`url(#${gradId})`}
          strokeWidth="1.15"
          strokeOpacity="0.92"
        />

        {/* Subtle inner hairline */}
        <circle
          cx="60"
          cy="60"
          r="41"
          stroke={`url(#${gradId})`}
          strokeWidth="0.5"
          strokeOpacity="0.55"
        />

        {/* Tiny cardinal diamond finials */}
        <rect x="58.2" y="13.2" width="3.6" height="3.6" transform="rotate(45 60 15)" fill={`url(#${gradId})`} />
        <rect x="58.2" y="103.2" width="3.6" height="3.6" transform="rotate(45 60 105)" fill={`url(#${gradId})`} />
        <rect x="13.2" y="58.2" width="3.6" height="3.6" transform="rotate(45 15 60)" fill={`url(#${gradId})`} />
        <rect x="103.2" y="58.2" width="3.6" height="3.6" transform="rotate(45 105 60)" fill={`url(#${gradId})`} />

        {/* Engraved monogram */}
        <text
          x="60"
          y="67"
          textAnchor="middle"
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="35"
          fontStyle="italic"
          fontWeight="700"
          letterSpacing="-1"
          fill={`url(#${gradId})`}
        >
          S<tspan fontSize="22" fontStyle="normal" fontFamily="'Cinzel', Georgia, serif" dx="1" dy="-2">&amp;</tspan>
          <tspan fontSize="35" fontStyle="italic" dx="1" dy="2">V</tspan>
        </text>

        {/* Bottom year engraving */}
        <text
          x="60"
          y="87.5"
          textAnchor="middle"
          fontFamily="'Cinzel', Georgia, serif"
          fontSize="7.5"
          fontWeight="600"
          letterSpacing="2.8"
          fill={`url(#${gradId})`}
          fillOpacity="0.88"
        >
          2027
        </text>
      </svg>
    </div>
  );
}
