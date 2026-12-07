import { useMemo } from 'react'
import { isXmas } from '../season'

// Flocons qui tombent doucement (periode de Noel uniquement, coupes si l'appareil demande moins d'animations)
export default function Snow({ count = 18 }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: (i * 53 + 7) % 100,
    size: 10 + ((i * 7) % 12),
    dur: 9 + ((i * 5) % 9),
    delay: -((i * 3.7) % 16),
    drift: ((i % 5) - 2) * 14,
    op: 0.55 + ((i * 3) % 5) / 12,
  })), [count])
  if (!isXmas()) return null
  return (
    <div className="snow" aria-hidden>
      {flakes.map((f, i) => (
        <span key={i} style={{ left: `${f.left}%`, fontSize: f.size, opacity: f.op, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, '--drift': `${f.drift}px` }}>❄</span>
      ))}
    </div>
  )
}
