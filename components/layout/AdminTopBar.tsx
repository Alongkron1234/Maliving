'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut, ChevronDown } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'

export default function AdminTopBar({ fullName }: { fullName: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const initials = fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className={`${notoSansThai.variable} font-[family-name:var(--font-lp)] hidden lg:flex items-center justify-end px-8 pt-5 print:hidden`} ref={ref}>
      <div className="relative">
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-white border border-lp-line shadow-lp hover:border-lp-orange transition-colors"
        >
          <span className="w-7 h-7 rounded-full bg-lp-peach flex items-center justify-center text-xs font-bold text-lp-orange-strong shrink-0">
            {initials}
          </span>
          <span className="text-sm font-semibold text-lp-ink">{fullName}</span>
          <ChevronDown size={14} className="text-lp-body" />
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-lp-line shadow-lp py-1.5 z-50">
            <div className="px-3.5 py-2 border-b border-lp-line">
              <p className="text-xs text-lp-body">ผู้ดูแลระบบ</p>
              <p className="text-sm font-semibold text-lp-ink truncate">{fullName}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-lp-body hover:bg-lp-peach/60 hover:text-lp-ink transition-colors"
            >
              <LogOut size={14} />
              ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
