'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import RobotMascot from '@/components/landing/RobotMascot'

// Floating shortcut to the AI assistant chat, visible on every admin page except
// the assistant page itself (no point linking to where you already are).
export default function AgentFab() {
  const pathname = usePathname()
  if (pathname.startsWith('/admin/agent')) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 print:hidden">
      {/* Label pill — revealed on hover of the group below */}
      <Link
        href="/admin/agent"
        aria-label="เปิดผู้ช่วย AI"
        className="group flex items-center gap-2"
      >
        <span
          className="max-w-0 group-hover:max-w-[7rem] overflow-hidden whitespace-nowrap
                     transition-[max-width] duration-300 ease-out"
        >
          <span className="inline-block bg-white text-lp-orange-strong text-sm font-semibold px-3.5 py-2 rounded-full shadow-[0_2px_8px_rgba(36,25,18,0.12)]">
            ผู้ช่วย AI
          </span>
        </span>

        <span className="relative flex items-center justify-center w-14 h-14 shrink-0">
          {/* Soft pulsing halo behind the icon */}
          <span className="absolute inset-0 rounded-full bg-lp-orange/35 animate-ping-slow" />
          <span
            className="relative flex items-center justify-center w-14 h-14 rounded-full bg-lp-orange-strong
                       shadow-[0_4px_16px_rgba(168,78,12,0.35)]
                       transition-transform duration-300 ease-out
                       group-hover:-translate-y-1 group-hover:rotate-3 group-hover:shadow-[0_8px_24px_rgba(168,78,12,0.45)]"
          >
            <RobotMascot className="size-10" />
          </span>
        </span>
      </Link>
    </div>
  )
}
