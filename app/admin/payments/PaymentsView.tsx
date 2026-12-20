import Link from 'next/link'
import { Banknote, Landmark, QrCode, Wallet } from 'lucide-react'
import MonthFilter from '@/components/admin/MonthFilter'
import { Page, PageHeader, chip } from '@/components/admin/PageParts'
import { THAI_MONTHS } from '@/lib/months'
import { METHODS } from '@/lib/payments'
import PaymentsTable, { type PaymentRow } from './PaymentsTable'
import PendingSlipsList, { type PendingSlip } from './PendingSlipsList'

const icons = { cash: Banknote, transfer: Landmark, qr: QrCode }
const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`

export default function PaymentsView({ payments, pendingSlips, month, year, showAll }: {
  payments: PaymentRow[]
  pendingSlips: PendingSlip[]
  month: number
  year: number
  showAll: boolean
}) {
  const total = payments.reduce((sum, p) => sum + p.amount, 0)
  const average = payments.length ? Math.round(total / payments.length) : 0
  const period = showAll ? 'ทุกเดือน' : `${THAI_MONTHS[month - 1]} ${year + 543}`
  const methods = (Object.keys(METHODS) as (keyof typeof METHODS)[]).map(key => {
    const rows = payments.filter(p => p.method === key)
    return { key, ...METHODS[key], count: rows.length, sum: rows.reduce((s, p) => s + p.amount, 0) }
  })

  return (
    <Page>
      <PageHeader title="ชำระเงิน" subtitle={`รายการรับเงิน ${period}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/payments?view=all" aria-current={showAll ? 'page' : undefined} className={chip(showAll)}>ทั้งหมด</Link>
          <MonthFilter path="/admin/payments" currentMonth={month} currentYear={year} />
        </div>
      </PageHeader>

      <section aria-label="สรุปยอดรับ" className="lp-rise mb-6 grid gap-6 rounded-3xl border border-lp-line bg-white p-6 shadow-lp md:grid-cols-[1fr_1.4fr] md:items-center">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-[#dcefe3] text-[#1f6b47]">
            <Wallet size={28} />
          </span>
          <div>
            <p className="text-sm">ยอดรับรวม</p>
            <p className="text-4xl font-bold text-[#1f6b47]">{baht(total)}</p>
            <p className="text-sm">{payments.length} รายการ · เฉลี่ย {baht(average)}</p>
          </div>
        </div>
        <div>
          <div aria-hidden className="flex h-3 overflow-hidden rounded-full bg-lp-bg">
            {methods.map(m => m.sum > 0 && <span key={m.key} className={m.bar} style={{ width: `${(m.sum / total) * 100}%` }} />)}
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {methods.map(m => {
              const Icon = icons[m.key]
              return (
                <li key={m.key} className={`rounded-2xl p-3 ${m.tint}`}>
                  <p className="flex items-center gap-1.5 text-xs font-semibold"><Icon size={14} aria-hidden /> {m.label} · {m.count}</p>
                  <p className="text-lg font-bold text-lp-ink">{baht(m.sum)}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {pendingSlips.length > 0 && (
        <section aria-label="สลิปรอตรวจสอบ" className="mb-6 rounded-3xl bg-[#fff8e3] p-5">
          <h2 className="text-lg font-bold text-lp-ink">สลิปรอตรวจสอบ {pendingSlips.length} รายการ</h2>
          <p className="mb-4 text-sm">ผู้เช่าแจ้งชำระเงินไว้ รอการยืนยัน</p>
          <PendingSlipsList slips={pendingSlips} />
        </section>
      )}

      <PaymentsTable payments={payments} />
    </Page>
  )
}
