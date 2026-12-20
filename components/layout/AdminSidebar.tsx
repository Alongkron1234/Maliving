'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  BedDouble,
  Users,
  Zap,
  FileText,
  CreditCard,
  Wrench,
  Megaphone,
  Bot,
  HelpCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import logoWord from '@/public/images/logo-word.webp'

const navItems = [
  { href: '/admin', label: 'แดชบอร์ด', icon: LayoutDashboard, exact: true },
  { href: '/admin/rooms', label: 'ห้องพัก', icon: BedDouble },
  { href: '/admin/tenants', label: 'ผู้เช่า', icon: Users },
  { href: '/admin/meters', label: 'มิเตอร์', icon: Zap },
  { href: '/admin/bills', label: 'บิล', icon: FileText },
  { href: '/admin/payments', label: 'ชำระเงิน', icon: CreditCard },
  { href: '/admin/maintenance', label: 'แจ้งซ่อม', icon: Wrench },
  { href: '/admin/announcements', label: 'ประกาศ', icon: Megaphone },
  { href: '/admin/agent', label: 'ผู้ช่วย AI', icon: Bot },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  // Label text shown in the mobile drawer immediately (opacity-100), hidden at lg+
  // until the whole rail is hovered — that's what turns it into a collapsed icon
  // rail that flies out to full width on hover instead of taking up permanent space.
  const labelClass = 'opacity-100 lg:opacity-0 lg:group-hover/sidebar:opacity-100 transition-opacity duration-200 whitespace-nowrap'

  const chrome = `${notoSansThai.variable} font-[family-name:var(--font-lp)]`
  const itemClass = 'flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lp-orange'
  const idleClass = 'text-lp-body hover:bg-lp-peach/60 hover:text-lp-ink'

  return (
    <>
      {/* Mobile top bar — hidden on lg+ where the sidebar rail is always visible */}
      <header className={`${chrome} lg:hidden sticky top-0 z-20 flex items-center justify-between h-14 px-4 bg-white border-b border-lp-line print:hidden`}>
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 -ml-2 text-lp-ink"
          aria-label="เปิดเมนู"
        >
          <Menu size={20} />
        </button>
        <Image src={logoWord} alt="Maliving Dormitory" className="h-8 w-auto" />
        <div className="w-9" />
      </header>

      {/* Backdrop for the mobile drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar — off-canvas drawer on mobile; on lg+ it's a fixed, always-on-top
          icon rail (76px) that expands to a full flyout (256px) on hover, so it
          never pushes page content around — see lg:pl-[76px] on <main>. */}
      <aside
        className={`${chrome} group/sidebar fixed inset-y-0 left-0 z-40 bg-white border-r border-lp-line flex flex-col shrink-0 print:hidden overflow-hidden
                    w-64 transition-transform duration-200 ease-out
                    lg:w-[76px] lg:transition-[width] lg:duration-300 lg:ease-in-out lg:hover:w-64 lg:hover:shadow-[0_16px_40px_rgba(0,0,0,0.14)]
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-lp-line shrink-0">
          {/* รูปเดียวตลอด: ตอนแถบหุบบนจอใหญ่ตัดให้เห็นแค่ตัว M แล้วค่อยๆ เปิดออกพร้อมความกว้างแถบ */}
          <Image
            src={logoWord}
            alt="Maliving Dormitory"
            className="h-10 w-auto max-w-none shrink-0 lg:translate-y-1.5 lg:[clip-path:inset(0_77.9%_28%_0)] lg:transition-[clip-path,translate] lg:duration-300 lg:ease-in-out lg:group-hover/sidebar:translate-y-0 lg:group-hover/sidebar:[clip-path:inset(0_0_0_0)]"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden ml-auto p-1 text-lp-body hover:text-lp-ink"
            aria-label="ปิดเมนู"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const isActive = exact ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setIsOpen(false)}
                title={label}
                aria-current={isActive ? 'page' : undefined}
                className={`${itemClass} ${isActive ? 'bg-lp-peach text-lp-orange-strong' : idleClass}`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className="shrink-0" />
                <span className={labelClass}>{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-lp-line space-y-1 shrink-0">
          <Link
            href="/admin/help"
            onClick={() => setIsOpen(false)}
            title="Help Center"
            className={`${itemClass} ${idleClass}`}
          >
            <HelpCircle size={18} strokeWidth={2} className="shrink-0" />
            <span className={labelClass}>Help Center</span>
          </Link>
          <button
            onClick={handleLogout}
            title="ออกจากระบบ"
            className={`${itemClass} ${idleClass}`}
          >
            <LogOut size={18} strokeWidth={2} className="shrink-0" />
            <span className={labelClass}>ออกจากระบบ</span>
          </button>
        </div>
      </aside>
    </>
  )
}
