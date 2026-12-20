// โครงหน้าแอดมินที่หน้าชำระเงิน แจ้งซ่อม และประกาศใช้ร่วมกัน
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'

export function Page({ width = 'max-w-6xl', children }: { width?: string; children: React.ReactNode }) {
  return <div className={`dash-root ${notoSansThai.variable} mx-auto ${width} p-5 sm:p-8`}>{children}</div>
}

export function PageHeader({ title, subtitle, back, children }: {
  title: string
  subtitle?: React.ReactNode
  back?: { href: string; label: string }
  children?: React.ReactNode
}) {
  return (
    <header className="lp-rise mb-6">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-lp-orange-strong">
          <ArrowLeft size={15} aria-hidden /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-lp-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm">{subtitle}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

export const primaryLink =
  'inline-flex min-h-11 items-center gap-2 rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]'

export const chip = (active: boolean) =>
  `inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
    active ? 'border-lp-orange-strong bg-lp-orange-strong text-white' : 'border-lp-line bg-white text-lp-ink hover:border-lp-orange'
  }`
