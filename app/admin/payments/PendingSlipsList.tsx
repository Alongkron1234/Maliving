'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check, X, ImageOff } from 'lucide-react'
import { THAI_MONTHS } from '@/lib/months'

export type PendingSlip = {
  id: string
  amount: number
  created_at: string
  bill_id: string
  slip_signed_url: string | null
  tenant_name: string
  room_number: string
  floor: number | null
  billing_month: number
  billing_year: number
}


export default function PendingSlipsList({ slips }: { slips: PendingSlip[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {slips.map(slip => (
        <SlipCard key={slip.id} slip={slip} />
      ))}
    </div>
  )
}

function SlipCard({ slip }: { slip: PendingSlip }) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [rejecting, setRejecting] = useState(false)
  const [note, setNote] = useState('')

  async function review(decision: 'approve' | 'reject') {
    setLoading(decision)
    setError(null)

    const res = await fetch('/api/admin/review-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_id: slip.id, decision, note: decision === 'reject' ? note : undefined }),
    })
    const body = await res.json()

    if (!res.ok) {
      setError(body.error ?? 'เกิดข้อผิดพลาด')
      setLoading(null)
      return
    }

    router.refresh()
  }

  const createdAt = new Date(slip.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div className="bg-white rounded-2xl border border-lp-line shadow-lp overflow-hidden flex flex-col">
      {slip.slip_signed_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- signed URL, next/image can't optimize an expiring remote URL well
        <img src={slip.slip_signed_url} alt="สลิปการโอนเงิน" className="w-full h-48 object-cover bg-lp-bg" />
      ) : (
        <div className="w-full h-48 flex items-center justify-center bg-lp-bg text-lp-body">
          <ImageOff size={28} />
        </div>
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <Link href={`/admin/bills/${slip.bill_id}`} className="text-sm font-bold text-lp-ink hover:text-lp-orange-strong transition-colors">
            {slip.tenant_name} · ห้อง {slip.room_number}
          </Link>
          <p className="text-xs text-lp-body mt-0.5">
            {THAI_MONTHS[slip.billing_month - 1]} {slip.billing_year + 543} · ส่งเมื่อ {createdAt}
          </p>
        </div>

        <p className="text-lg font-bold text-lp-orange-strong">฿{slip.amount.toLocaleString('th-TH')}</p>

        {error && <p className="text-xs text-[#b02222] bg-[#fdecec] px-2.5 py-1.5 rounded-lg">{error}</p>}

        {rejecting ? (
          <div className="flex flex-col gap-2 mt-auto">
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="เหตุผลที่ปฏิเสธ (ถ้ามี)"
              className="w-full px-3 py-2 text-sm border border-lp-line rounded-lg outline-none focus:border-lp-orange"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejecting(false)}
                className="flex-1 min-h-10 rounded-full border border-lp-line text-xs font-semibold text-lp-ink hover:border-lp-orange hover:text-lp-orange-strong transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => review('reject')}
                disabled={loading !== null}
                className="flex-1 min-h-10 rounded-full bg-[#b02222] hover:bg-[#8f1b1b] text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {loading === 'reject' ? 'กำลังบันทึก…' : 'ยืนยันปฏิเสธ'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 mt-auto">
            <button
              onClick={() => setRejecting(true)}
              disabled={loading !== null}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-full border border-[#f0a8a8] text-xs font-semibold text-[#b02222] hover:bg-[#fdecec] transition-colors disabled:opacity-60"
            >
              <X size={13} />
              ปฏิเสธ
            </button>
            <button
              onClick={() => review('approve')}
              disabled={loading !== null}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-10 rounded-full bg-[#1f6b47] hover:bg-[#185539] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <Check size={13} />
              {loading === 'approve' ? 'กำลังยืนยัน…' : 'ยืนยันชำระ'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
