'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReceiptText } from 'lucide-react'
import { THAI_MONTHS } from '@/lib/months'
import { METHODS } from '@/lib/payments'

export type PaymentRow = {
  id: string
  amount: number
  method: string
  paid_at: string
  bill_id: string
  tenant_name: string
  room_number: string
  floor: number | null
  billing_month: number
  billing_year: number
}

function view(p: PaymentRow) {
  return {
    method: METHODS[p.method as keyof typeof METHODS] ?? { label: p.method, badge: 'bg-[#e8edf4] text-lp-body' },
    period: `${THAI_MONTHS[p.billing_month - 1]} ${p.billing_year + 543}`,
    paidAt: new Date(p.paid_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
    amount: `฿${p.amount.toLocaleString('th-TH')}`,
  }
}

const roomBadge = 'grid size-11 shrink-0 place-items-center rounded-t-2xl rounded-b-md bg-lp-peach text-base font-bold text-lp-orange-strong'

export default function PaymentsTable({ payments }: { payments: PaymentRow[] }) {
  const router = useRouter()

  if (payments.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-lp-line bg-white p-14 text-center">
        <span aria-hidden className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-lp-peach text-lp-orange-strong">
          <ReceiptText size={28} />
        </span>
        <p className="font-bold text-lp-ink">ยังไม่มีรายการชำระเงิน</p>
        <p className="text-sm">รายการจะขึ้นที่นี่หลังบันทึกการชำระเงินในหน้าบิล</p>
        <Link href="/admin/bills" className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline">ไปหน้าบิล</Link>
      </div>
    )
  }

  return (
    <div className="lp-rise overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp">
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="border-b border-lp-line bg-[#f6f8fc] text-left text-xs text-lp-body">
            <th className="px-5 py-3 font-semibold">ห้อง / ผู้เช่า</th>
            <th className="px-4 py-3 font-semibold">งวดบิล</th>
            <th className="px-4 py-3 font-semibold">วันที่ชำระ</th>
            <th className="px-4 py-3 text-center font-semibold">วิธีชำระ</th>
            <th className="px-5 py-3 text-right font-semibold">จำนวนเงิน</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-lp-line">
          {payments.map(p => {
            const v = view(p)
            return (
              <tr key={p.id} onClick={() => router.push(`/admin/bills/${p.bill_id}`)} className="cursor-pointer transition-colors hover:bg-[#fff6ee]">
                <td className="px-5 py-3">
                  <span className="flex items-center gap-3">
                    <span className={roomBadge}>{p.room_number}</span>
                    <Link href={`/admin/bills/${p.bill_id}`} onClick={e => e.stopPropagation()} className="font-semibold text-lp-ink">{p.tenant_name}</Link>
                  </span>
                </td>
                <td className="px-4 py-3 text-lp-ink">{v.period}</td>
                <td className="px-4 py-3">{v.paidAt}</td>
                <td className="px-4 py-3 text-center"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${v.method.badge}`}>{v.method.label}</span></td>
                <td className="px-5 py-3 text-right text-base font-bold text-lp-ink">{v.amount}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <ul className="divide-y divide-lp-line md:hidden">
        {payments.map(p => {
          const v = view(p)
          return (
            <li key={p.id}>
              <Link href={`/admin/bills/${p.bill_id}`} className="flex items-center gap-3 p-4">
                <span className={roomBadge}>{p.room_number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-lp-ink">{p.tenant_name}</span>
                  <span className="block text-xs">{v.period} · จ่าย {v.paidAt}</span>
                </span>
                <span className="text-right">
                  <span className="block font-bold text-lp-ink">{v.amount}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${v.method.badge}`}>{v.method.label}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
