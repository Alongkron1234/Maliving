'use client'

import { useEffect, useRef } from 'react'

// เนื้อหาแสดงอยู่แล้วใน HTML จาก server; ซ่อนเฉพาะส่วนที่ยังอยู่ใต้จอ แล้วค่อยเผยตอนเลื่อนถึง
export default function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    el.dataset.hidden = ''
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        delete el.dataset.hidden
        el.classList.add('in-view')
        observer.disconnect()
      },
      { threshold: 0.12 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`lp-reveal ${className}`}>
      {children}
    </div>
  )
}
