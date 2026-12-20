'use client'

import { useEffect, useRef } from 'react'

// ตั้ง CSS variables ให้ลูก .lp-drift: --lp-scroll (-1..1 ตามตำแหน่ง scroll), --lp-px/py (-1..1 ตามเมาส์)
export default function Parallax({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let scrollFrame = 0
    let pointerFrame = 0

    const update = () => {
      scrollFrame = 0
      const rect = el.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > window.innerHeight) return
      // hero อยู่บนสุดของหน้า จึงเริ่มที่ 0 แล้วค่อยเลื่อน
      const offset = Math.max(-1, Math.min(1, (80 - rect.top) / window.innerHeight))
      el.style.setProperty('--lp-scroll', offset.toFixed(3))
    }
    const onScroll = () => {
      scrollFrame ||= requestAnimationFrame(update)
    }
    const setPointer = (x: number, y: number) => {
      cancelAnimationFrame(pointerFrame)
      pointerFrame = requestAnimationFrame(() => {
        el.style.setProperty('--lp-px', x.toFixed(3))
        el.style.setProperty('--lp-py', y.toFixed(3))
      })
    }
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = el.getBoundingClientRect()
      setPointer(((e.clientX - rect.left) / rect.width) * 2 - 1, ((e.clientY - rect.top) / rect.height) * 2 - 1)
    }
    const onPointerLeave = () => setPointer(0, 0)

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerleave', onPointerLeave)
    return () => {
      cancelAnimationFrame(scrollFrame)
      cancelAnimationFrame(pointerFrame)
      window.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
