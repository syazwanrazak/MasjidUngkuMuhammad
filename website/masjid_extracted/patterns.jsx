// Reusable Islamic geometric SVG patterns + decorative elements
// Hand-crafted from regular polygons / star tessellations — no AI-slop drawing.

// 8-pointed star (Khatam) — built from two rotated squares
function StarKhatam({ size = 120, stroke = 1.5, color = "currentColor", fill = "none", style = {} }) {
  const c = size / 2;
  const r = size * 0.46;
  const inner = size * 0.19;
  // 8 outer points + 8 inner points
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : inner;
    pts.push(`${c + Math.cos(ang) * rad},${c + Math.sin(ang) * rad}`);
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style}>
      <polygon points={pts.join(" ")} fill={fill} stroke={color} strokeWidth={stroke} strokeLinejoin="miter" />
    </svg>
  );
}

// Tile pattern — repeating 8-fold rosette in a square cell
function GeoTilePattern({ id = "geo-tile", color = "currentColor", opacity = 0.2 }) {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <pattern id={id} x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
          <g stroke={color} strokeWidth="0.8" fill="none" opacity={opacity}>
            {/* 8-pt star */}
            <polygon points="40,10 48,32 70,32 52,46 60,68 40,55 20,68 28,46 10,32 32,32" />
            {/* Surrounding diamonds */}
            <polygon points="40,0 50,10 40,20 30,10" />
            <polygon points="80,40 70,50 80,60" />
            <polygon points="40,60 50,70 40,80 30,70" />
            <polygon points="0,40 10,50 0,60" />
          </g>
        </pattern>
      </defs>
    </svg>
  );
}

// Full-bleed hero geometric ornament — large rotating star with concentric rings
function HeroGeo({ size = 600, color = "rgba(245,239,227,0.18)", stroke = 1, animate = true }) {
  const c = size / 2;
  const rings = [0.95, 0.78, 0.6, 0.42, 0.24];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
         style={{ animation: animate ? "slow-rotate 120s linear infinite" : "none" }}>
      <g stroke={color} fill="none" strokeWidth={stroke}>
        {/* Outer dodecagon */}
        {[0.95].map((rr) => {
          const r = (size / 2) * rr;
          const pts = [];
          for (let i = 0; i < 12; i++) {
            const a = (Math.PI * 2 * i) / 12 - Math.PI / 2;
            pts.push(`${c + Math.cos(a) * r},${c + Math.sin(a) * r}`);
          }
          return <polygon key={rr} points={pts.join(" ")} />;
        })}
        {/* Inner concentric stars */}
        {rings.slice(1).map((rr, idx) => {
          const r = (size / 2) * rr;
          const inner = r * 0.4;
          const sides = idx % 2 === 0 ? 16 : 12;
          const pts = [];
          for (let i = 0; i < sides * 2; i++) {
            const a = (Math.PI * 2 * i) / (sides * 2) - Math.PI / 2;
            const rad = i % 2 === 0 ? r : inner;
            pts.push(`${c + Math.cos(a) * rad},${c + Math.sin(a) * rad}`);
          }
          return <polygon key={idx} points={pts.join(" ")} />;
        })}
        {/* Radial spokes */}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (Math.PI * 2 * i) / 24;
          return <line key={i} x1={c + Math.cos(a) * (size * 0.12)} y1={c + Math.sin(a) * (size * 0.12)}
                       x2={c + Math.cos(a) * (size * 0.475)} y2={c + Math.sin(a) * (size * 0.475)} />;
        })}
      </g>
    </svg>
  );
}

// Decorative arch — used behind imagery
function MihrabArch({ width = 200, height = 280, color = "currentColor", stroke = 1, fill = "none" }) {
  const w = width, h = height;
  // Pointed arch (mihrab style)
  const d = `M 0 ${h} L 0 ${h * 0.5} Q 0 ${h * 0.18} ${w / 2} ${h * 0.04} Q ${w} ${h * 0.18} ${w} ${h * 0.5} L ${w} ${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={d} stroke={color} strokeWidth={stroke} fill={fill} />
    </svg>
  );
}

// Thin filigree divider with central diamond
function GeoDivider({ width = 320, color = "currentColor", opacity = 0.4 }) {
  return (
    <svg width={width} height="14" viewBox={`0 0 ${width} 14`} style={{ display: "block" }}>
      <g stroke={color} strokeWidth="1" fill="none" opacity={opacity}>
        <line x1="0" y1="7" x2={width / 2 - 18} y2="7" />
        <line x1={width / 2 + 18} y1="7" x2={width} y2="7" />
        <polygon points={`${width / 2 - 8},7 ${width / 2},1 ${width / 2 + 8},7 ${width / 2},13`} fill={color} fillOpacity="0.15" />
        <circle cx={width / 2} cy="7" r="2" fill={color} fillOpacity="0.6" stroke="none" />
      </g>
    </svg>
  );
}

// Animated morph — three star paths cross-fade
function MorphStar({ size = 200, color = "currentColor", duration = 8 }) {
  const id = React.useId();
  const c = size / 2;
  const make = (sides, rRatio, innerRatio) => {
    const r = (size / 2) * rRatio;
    const inner = r * innerRatio;
    const pts = [];
    for (let i = 0; i < sides * 2; i++) {
      const a = (Math.PI * 2 * i) / (sides * 2) - Math.PI / 2;
      const rad = i % 2 === 0 ? r : inner;
      pts.push(`${c + Math.cos(a) * rad},${c + Math.sin(a) * rad}`);
    }
    return pts.join(" ");
  };
  const a = make(8, 0.9, 0.4);
  const b = make(12, 0.9, 0.55);
  const c1 = make(6, 0.9, 0.35);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} key={id}>
      <polygon points={a} stroke={color} strokeWidth="1" fill="none">
        <animate attributeName="points" dur={`${duration}s`} repeatCount="indefinite"
                 values={`${a};${b};${c1};${a}`} />
        <animateTransform attributeName="transform" type="rotate"
                          from={`0 ${c} ${c}`} to={`360 ${c} ${c}`}
                          dur={`${duration * 4}s`} repeatCount="indefinite" />
      </polygon>
    </svg>
  );
}

// Striped placeholder for imagery (mosque photography)
function ImagePlaceholder({ label = "MOSQUE PHOTOGRAPHY", aspect = "16/9", style = {}, dark = false }) {
  const bg = dark ? "var(--c-teal-dk)" : "var(--c-sand)";
  const fg = dark ? "var(--c-cream)" : "var(--c-teal)";
  return (
    <div style={{
      aspectRatio: aspect,
      background: `repeating-linear-gradient(135deg, ${bg} 0, ${bg} 14px, ${dark ? 'rgba(255,255,255,0.04)' : 'rgba(31,58,61,0.05)'} 14px, ${dark ? 'rgba(255,255,255,0.04)' : 'rgba(31,58,61,0.05)'} 28px)`,
      color: fg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--f-mono)",
      fontSize: 11,
      letterSpacing: "0.15em",
      position: "relative",
      ...style,
    }}>
      <span style={{ background: bg, padding: "6px 12px", borderRadius: 2 }}>{label}</span>
    </div>
  );
}

Object.assign(window, { StarKhatam, GeoTilePattern, HeroGeo, MihrabArch, GeoDivider, MorphStar, ImagePlaceholder });
