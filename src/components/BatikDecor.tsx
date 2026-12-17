import React from 'react';

export const BatikDivider: React.FC<{ dark?: boolean; className?: string }> = ({
  dark = false,
  className = '',
}) => {
  const strokeColor = dark ? '#BE884C' : '#8C5832';
  const lineColor = dark ? 'rgba(216, 199, 178, 0.2)' : 'rgba(90, 55, 34, 0.2)';

  return (
    <div className={`w-full flex items-center gap-4 select-none ${className}`} aria-hidden="true">
      <div className="flex-1 h-px" style={{ backgroundColor: lineColor }} />
      <svg width="72" height="20" viewBox="0 0 72 20" fill="none" className="shrink-0">
        <path
          d="M10 10 C15 4, 21 4, 26 10 C21 16, 15 16, 10 10 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <circle cx="36" cy="10" r="3" stroke={strokeColor} strokeWidth="1.2" />
        <path
          d="M36 3 L39 7 M36 17 L39 13 M36 3 L33 7 M36 17 L33 13"
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <path
          d="M46 10 C51 4, 57 4, 62 10 C57 16, 51 16, 46 10 Z"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
      </svg>
      <div className="flex-1 h-px" style={{ backgroundColor: lineColor }} />
    </div>
  );
};

export const TShirtSvgMockup: React.FC<{
  shirtColor: string;
  inkColor: string;
  variant: 'jethe' | '8370';
}> = ({ shirtColor, inkColor, variant }) => {
  return (
    <div
      className="w-full h-full flex items-center justify-center p-6 batik-kawung-bg"
      style={{ backgroundColor: '#E5D7C3' }}
    >
      <svg viewBox="0 0 320 260" className="w-full max-w-[270px] drop-shadow-md">
        {/* Shirt silhouette */}
        <path
          d="M112 24 C128 40, 192 40, 208 24 L258 42 L292 98 L254 116 L236 86 L236 238 L84 238 L84 86 L66 116 L28 98 L62 42 Z"
          fill={shirtColor}
          stroke="rgba(31, 19, 12, 0.25)"
          strokeWidth="2"
        />
        {/* Neck ribbing */}
        <path
          d="M112 24 C128 44, 192 44, 208 24"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="5"
        />
        {/* Hem stitch */}
        <line
          x1="86"
          y1="228"
          x2="234"
          y2="228"
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="3 3"
          strokeWidth="1.2"
        />

        {variant === 'jethe' ? (
          <g transform="translate(182, 74)">
            {/* Left chest pocket Kawung crest */}
            <circle cx="18" cy="18" r="16" fill="none" stroke={inkColor} strokeWidth="1.4" />
            <path
              d="M18 4 C22 10, 22 15, 18 18 C14 15, 14 10, 18 4 Z M32 18 C26 22, 21 22, 18 18 C21 14, 26 14, 32 18 Z M18 32 C14 26, 14 21, 18 18 C22 21, 22 26, 18 32 Z M4 18 C10 14, 15 14, 18 18 C15 22, 10 22, 4 18 Z"
              fill={inkColor}
            />
            <text
              x="18"
              y="46"
              textAnchor="middle"
              fill={inkColor}
              fontSize="7"
              letterSpacing="2"
              fontFamily="Fraunces, serif"
            >
              JETHE
            </text>
          </g>
        ) : (
          <g transform="translate(160, 128)">
            <circle cx="0" cy="0" r="46" fill="none" stroke={inkColor} strokeWidth="2" />
            <circle
              cx="0"
              cy="0"
              r="38"
              fill="none"
              stroke={inkColor}
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <path
              d="M0 -24 L6 -8 L22 -8 L9 2 L14 18 L0 8 L-14 18 L-9 2 L-22 -8 L-6 -8 Z"
              fill={inkColor}
              opacity="0.9"
            />
            <text
              x="0"
              y="28"
              textAnchor="middle"
              fill={inkColor}
              fontSize="7.5"
              fontWeight="600"
              letterSpacing="1"
              fontFamily="Fraunces, serif"
            >
              ALON-ALON
            </text>
            <text
              x="0"
              y="-28"
              textAnchor="middle"
              fill={inkColor}
              fontSize="6.5"
              letterSpacing="1.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              JOGJA · 8370
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export const TShirtTemplateOutline: React.FC<{
  shirtColor: string;
  className?: string;
}> = ({ shirtColor, className = '' }) => {
  return (
    <svg
      viewBox="0 0 420 460"
      className={`w-full h-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <filter id="shirtShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#1D110A" floodOpacity="0.18" />
        </filter>
      </defs>
      {/* Main T-shirt body */}
      <path
        d="M148 34 C172 60, 248 60, 272 34 L344 58 L398 148 L342 178 L314 130 L314 426 L106 426 L106 130 L78 178 L22 148 L76 58 Z"
        fill={shirtColor}
        filter="url(#shirtShadow)"
        stroke="rgba(31, 19, 12, 0.22)"
        strokeWidth="2"
      />
      {/* Back collar shadow */}
      <path
        d="M154 36 C176 48, 244 48, 266 36 C246 58, 174 58, 154 36 Z"
        fill="rgba(0,0,0,0.22)"
      />
      {/* Neck collar ribbing */}
      <path
        d="M146 34 C172 64, 248 64, 274 34"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="7"
      />
      <path
        d="M146 34 C172 64, 248 64, 274 34"
        fill="none"
        stroke="rgba(0,0,0,0.18)"
        strokeWidth="1.5"
      />
      {/* Sleeve & bottom hem stitch details */}
      <line
        x1="108"
        y1="412"
        x2="312"
        y2="412"
        stroke="rgba(255,255,255,0.14)"
        strokeDasharray="4 4"
        strokeWidth="1.5"
      />
      <line
        x1="31"
        y1="142"
        x2="82"
        y2="170"
        stroke="rgba(255,255,255,0.14)"
        strokeDasharray="3 3"
        strokeWidth="1.2"
      />
      <line
        x1="389"
        y1="142"
        x2="338"
        y2="170"
        stroke="rgba(255,255,255,0.14)"
        strokeDasharray="3 3"
        strokeWidth="1.2"
      />
    </svg>
  );
};
