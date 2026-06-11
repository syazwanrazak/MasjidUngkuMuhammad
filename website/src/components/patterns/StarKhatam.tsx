interface Props {
  size?: number
  stroke?: number
  color?: string
  fill?: string
  style?: React.CSSProperties
  className?: string
}

const r4 = (n: number) => Math.round(n * 1e4) / 1e4

export function StarKhatam({ size = 120, stroke = 1.5, color = 'currentColor', fill = 'none', style, className }: Props) {
  const c = size / 2
  const r = size * 0.46
  const inner = size * 0.19
  const pts = Array.from({ length: 16 }, (_, i) => {
    const ang = (Math.PI * 2 * i) / 16 - Math.PI / 2
    const rad = i % 2 === 0 ? r : inner
    return `${r4(c + Math.cos(ang) * rad)},${r4(c + Math.sin(ang) * rad)}`
  })
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={style} className={className} suppressHydrationWarning>
      <polygon points={pts.join(' ')} fill={fill} stroke={color} strokeWidth={stroke} strokeLinejoin="miter" />
    </svg>
  )
}
