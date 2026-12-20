'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { THAI_MONTHS, yearsAround } from '@/lib/months'

export default function MonthFilter({ path, currentMonth, currentYear }: { path: string; currentMonth: number; currentYear: number }) {
  const router = useRouter()
  const href = (month: number, year: number) => `${path}?month=${month}&year=${year}`
  const arrow = 'grid size-11 place-items-center rounded-full border border-lp-line bg-white transition-colors hover:border-lp-orange hover:bg-lp-peach/40'
  const select = 'h-11 cursor-pointer rounded-full border border-lp-line bg-white px-4 text-sm font-semibold text-lp-ink outline-none focus:border-lp-orange'

  return (
    <div className="flex items-center gap-2">
      <Link aria-label="เดือนก่อน" className={arrow} href={currentMonth === 1 ? href(12, currentYear - 1) : href(currentMonth - 1, currentYear)}>
        <ChevronLeft size={18} />
      </Link>
      <select aria-label="เดือน" value={currentMonth} onChange={e => router.replace(href(Number(e.target.value), currentYear))} className={select}>
        {THAI_MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
      </select>
      <select aria-label="ปี" value={currentYear} onChange={e => router.replace(href(currentMonth, Number(e.target.value)))} className={select}>
        {yearsAround(currentYear).map(y => <option key={y} value={y}>{y + 543}</option>)}
      </select>
      <Link aria-label="เดือนถัดไป" className={arrow} href={currentMonth === 12 ? href(1, currentYear + 1) : href(currentMonth + 1, currentYear)}>
        <ChevronRight size={18} />
      </Link>
    </div>
  )
}
