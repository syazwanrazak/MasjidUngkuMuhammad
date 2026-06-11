'use client'
import { useId } from 'react'

interface Props {
  size?: number
  color?: string
  duration?: number
  className?: string
}

export function MorphStar({ size = 200, color = 'currentColor', duration = 8, className }: Props) {
  const id = useId()
  const c = size / 2

  const r4 = (n: number) => Math.round(n * 1e4) / 1e4

  function make(sides: number, rRatio: number, innerRatio: number) {
    const r = (size / 2) * rRatio
    const inner = r * innerRatio
    return Array.from({ length: sides * 2 }, (_, i) => {
      const a = (Math.PI * 2 * i) / (sides * 2) - Math.PI / 2
      const rad = i % 2 === 0 ? r : inner
      return `${r4(c + Math.cos(a) * rad)},${r4(c + Math.sin(a) * rad)}`
    }).join(' ')
  }

  const a = make(8, 0.9, 0.4)
  const b = make(12, 0.9, 0.55)
  const c1 = make(6, 0.9, 0.35)

  return (
    <svg key={id} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={className}>
      <polygon points={a} stroke={color} strokeWidth="1" fill="none">
        <animate attributeName="points" dur={`${duration}s`} repeatCount="indefinite" values={`${a};${b};${c1};${a}`} />
        <animateTransform attributeName="transform" type="rotate"
          from={`0 ${c} ${c}`} to={`360 ${c} ${c}`}
          dur={`${duration * 4}s`} repeatCount="indefinite" />
      </polygon>
    </svg>
  )
}
