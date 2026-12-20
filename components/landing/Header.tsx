'use client'

import { House, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { maliving } from '@/lib/maliving-config'

const links = [
  { href: '#home', label: 'หน้าแรก' },
  { href: '#rooms', label: 'ห้องพัก' },
  { href: '#facilities', label: 'สิ่งอำนวยความสะดวก' },
  { href: '#system', label: 'ระบบจัดการ' },
  { href: '#contact', label: 'ติดต่อเรา' },
]

const login = (
  <Link
    href="/login"
    className="rounded-lg bg-lp-orange-strong px-4 py-2 text-sm font-bold text-white hover:bg-lp-ink"
  >
    เข้าสู่ระบบ
  </Link>
)

export default function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-30 border-b border-lp-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <a href="#home" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-lp-orange-strong">
          <span className="grid size-9 place-items-center rounded-xl bg-lp-orange-strong text-white">
            <House size={20} aria-hidden />
          </span>
          {maliving.name}
        </a>

        <nav aria-label="เมนูหลัก" className="hidden gap-5 text-sm font-medium lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="py-2 hover:text-lp-orange-strong">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {login}
          <button
            ref={toggle}
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-lp-line text-lp-ink lg:hidden"
            aria-expanded={open}
            aria-controls="lp-drawer"
            aria-label={open ? 'ปิดเมนู' : 'เปิดเมนู'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <nav
        id="lp-drawer"
        aria-label="เมนูมือถือ"
        hidden={!open}
        className="border-t border-lp-line bg-white px-4 py-2 lg:hidden"
      >
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="block py-3 font-medium text-lp-ink"
            onClick={() => setOpen(false)}
          >
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
