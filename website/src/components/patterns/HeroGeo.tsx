interface Props {
  size?: number
  color?: string
  stroke?: number
  animate?: boolean
  className?: string
  style?: React.CSSProperties
}

const r4 = (n: number) => Math.round(n * 1e4) / 1e4

export function HeroGeo({ size = 600, color = 'rgba(245,239,227,0.18)', stroke = 1, animate = true, className, style }: Props) {
  const c = size / 2
  const rings = [0.95, 0.78, 0.6, 0.42, 0.24]

  const outerPts = Array.from({ length: 12 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 12 - Math.PI / 2
    const r = (size / 2) * 0.95
    return `${r4(c + Math.cos(a) * r)},${r4(c + Math.sin(a) * r)}`
  })

  return (
    <svg
      width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ animation: animate ? 'slow-rotate 120s linear infinite' : 'none', ...style }}
      className={className}
      suppressHydrationWarning
    >
      <g stroke={color} fill="none" strokeWidth={stroke}>
        <polygon points={outerPts.join(' ')} />
        {rings.slice(1).map((rr, idx) => {
          const r = (size / 2) * rr
          const inner = r * 0.4
          const sides = idx % 2 === 0 ? 16 : 12
          const pts = Array.from({ length: sides * 2 }, (_, i) => {
            const a = (Math.PI * 2 * i) / (sides * 2) - Math.PI / 2
            const rad = i % 2 === 0 ? r : inner
            return `${r4(c + Math.cos(a) * rad)},${r4(c + Math.sin(a) * rad)}`
          })
          return <polygon key={idx} points={pts.join(' ')} />
        })}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (Math.PI * 2 * i) / 24
          return (
            <line key={i}
              x1={r4(c + Math.cos(a) * (size * 0.12))} y1={r4(c + Math.sin(a) * (size * 0.12))}
              x2={r4(c + Math.cos(a) * (size * 0.475))} y2={r4(c + Math.sin(a) * (size * 0.475))}
            />
          )
        })}
      </g>
    </svg>
  )
}
