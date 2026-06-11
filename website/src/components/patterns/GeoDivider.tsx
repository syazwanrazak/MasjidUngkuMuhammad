interface Props {
  width?: number
  color?: string
  opacity?: number
}

export function GeoDivider({ width = 320, color = 'currentColor', opacity = 0.4 }: Props) {
  return (
    <svg width={width} height="14" viewBox={`0 0 ${width} 14`} style={{ display: 'block', margin: '16px auto' }}>
      <g stroke={color} strokeWidth="1" fill="none" opacity={opacity}>
        <line x1="0" y1="7" x2={width / 2 - 18} y2="7" />
        <line x1={width / 2 + 18} y1="7" x2={width} y2="7" />
        <polygon points={`${width/2-8},7 ${width/2},1 ${width/2+8},7 ${width/2},13`} fill={color} fillOpacity="0.15" />
        <circle cx={width / 2} cy="7" r="2" fill={color} fillOpacity="0.6" stroke="none" />
      </g>
    </svg>
  )
}
