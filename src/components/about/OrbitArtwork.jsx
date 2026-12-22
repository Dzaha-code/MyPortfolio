const TICKS = Array.from({ length: 48 }, (_, index) => index * 7.5);
const MARKS = Array.from({ length: 12 }, (_, index) => index * 30);

// Three spiral arms of star-forming dust for the Plate 04 galaxy.
const SPIRAL = (() => {
  const dots = [];
  for (let arm = 0; arm < 3; arm += 1) {
    for (let i = 0; i < 38; i += 1) {
      const t = i / 37;
      const angle = arm * ((Math.PI * 2) / 3) + t * 4.35 + 0.35;
      const radius = 98 + Math.pow(t, 0.9) * 150;
      dots.push({
        x: 300 + Math.cos(angle) * radius,
        y: 300 + Math.sin(angle) * radius,
        r: 1.65 - t * 0.85,
        o: 0.72 - t * 0.46,
      });
    }
  }
  return dots;
})();

/** Decorative monochrome orbital instrument. Pauses under reduced motion via CSS. */
export default function OrbitArtwork() {
  return (
    <svg
      className="orbit-art"
      viewBox="0 0 600 600"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="orbit-haze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.07" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity="0.01" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="300" cy="300" r="290" fill="url(#orbit-haze)" />

      {/* static crosshair + bounding circle */}
      <g fill="none" stroke="rgba(242,240,236,0.16)" strokeWidth="1">
        <circle cx="300" cy="300" r="280" strokeDasharray="2 12" />
        <path d="M300 8V592M8 300H592" strokeDasharray="2 12" />
      </g>

      {/* outer slow ring with ticks */}
      <g className="spin-slow">
        <circle
          cx="300"
          cy="300"
          r="244"
          fill="none"
          stroke="rgba(242,240,236,0.34)"
          strokeWidth="1"
        />
        <g stroke="rgba(242,240,236,0.42)" strokeWidth="1">
          {TICKS.map((angle) => (
            <line
              key={angle}
              x1="300"
              y1="44"
              x2="300"
              y2={angle % 30 === 0 ? 66 : 56}
              transform={`rotate(${angle} 300 300)`}
            />
          ))}
        </g>
        <circle cx="300" cy="56" r="5" fill="#f2f0ec" />
        <rect x="532" y="288" width="24" height="24" fill="none" stroke="#f2f0ec" strokeWidth="1.5" />
      </g>

      {/* spiral arms — Plate 04 as a wireframe galaxy */}
      <g className="spin-mid galaxy-arms">
        {SPIRAL.map((dot, index) => (
          <circle
            key={index}
            cx={dot.x.toFixed(1)}
            cy={dot.y.toFixed(1)}
            r={dot.r.toFixed(2)}
            fill="#f2f0ec"
            opacity={dot.o.toFixed(2)}
          />
        ))}
      </g>

      {/* reversed tilted orbit */}
      <g className="spin-rev">
        <g transform="rotate(-24 300 300)" fill="none">
          <ellipse cx="300" cy="300" rx="272" ry="104" stroke="rgba(242,240,236,0.30)" strokeWidth="1" strokeDasharray="1 7" />
          <circle cx="572" cy="300" r="4" fill="#f2f0ec" />
          <circle cx="28" cy="300" r="2.5" fill="#9b9994" />
        </g>
      </g>

      {/* mid instrument */}
      <g className="spin-mid">
        <g transform="rotate(38 300 300)" fill="none">
          <ellipse cx="300" cy="300" rx="214" ry="76" stroke="rgba(242,240,236,0.5)" strokeWidth="1.4" />
          <rect x="506" y="292" width="16" height="16" fill="#f2f0ec" />
        </g>
        <g stroke="rgba(242,240,236,0.3)" strokeWidth="1">
          {MARKS.map((angle) => (
            <line
              key={angle}
              x1="300"
              y1="86"
              x2="300"
              y2={angle % 90 === 0 ? 104 : 96}
              transform={`rotate(${angle} 300 300)`}
            />
          ))}
        </g>
        <circle cx="300" cy="300" r="198" fill="none" stroke="rgba(242,240,236,0.2)" strokeWidth="1" strokeDasharray="2 10" />
      </g>

      {/* core */}
      <g>
        <circle cx="300" cy="300" r="112" fill="none" stroke="rgba(242,240,236,0.18)" strokeWidth="1" />
        <circle cx="300" cy="300" r="90" fill="#050505" stroke="rgba(242,240,236,0.55)" strokeWidth="1" strokeDasharray="1 6" />
        <circle cx="300" cy="300" r="74" fill="#050505" stroke="#f2f0ec" strokeWidth="2" />
        <circle cx="300" cy="300" r="58" fill="none" stroke="rgba(242,240,236,0.32)" strokeWidth="1" />
        <rect x="292" y="292" width="16" height="16" fill="#f2f0ec" />
        <path d="M300 206V226M300 374V394" stroke="rgba(242,240,236,0.5)" strokeWidth="1" />
      </g>

      {/* calibration marks */}
      <g fill="#f2f0ec">
        <circle cx="68" cy="84" r="1.6" opacity="0.7" />
        <circle cx="536" cy="72" r="1.3" opacity="0.5" />
        <circle cx="556" cy="486" r="1.6" opacity="0.65" />
        <circle cx="96" cy="512" r="1.4" opacity="0.5" />
        <circle cx="430" cy="548" r="1.2" opacity="0.45" />
        <circle cx="152" cy="132" r="1.1" opacity="0.4" />
      </g>

      {/* corner brackets */}
      <g fill="none" stroke="rgba(242,240,236,0.4)" strokeWidth="1">
        <path d="M22 44V22H44" />
        <path d="M556 22H578V44" />
        <path d="M22 556V578H44" />
        <path d="M556 578H578V556" />
      </g>
    </svg>
  );
}
