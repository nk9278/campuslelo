'use client'
import { useEffect, useState } from 'react'

/** A number that counts up once when the dashboard opens (instant for reduced-motion users). */
export default function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [n, setN] = useState(value)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || value <= 0) { setN(value); return }
    let raf = 0
    const start = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 700)
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    setN(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <span className="tabular-nums">{n.toLocaleString('en-IN')}{suffix}</span>
}
