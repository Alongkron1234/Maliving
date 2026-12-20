'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, Droplet, ReceiptText, Zap } from 'lucide-react'
import { saveRates, useRate } from '@/lib/rates'

export default function GenerateBillsPanel({
  month,
  year,
  ready,
  missing,
  unpaid,
}: {
  month: number
  year: number
  /** ห้องที่มิเตอร์ครบและยังไม่มีบิล */
  ready: number
  /** ห้องที่มีผู้เช่าแต่มิเตอร์ยังไม่ครบ */
  missing: number
  /** บิลที่ออกแล้วแต่ยังไม่จ่าย */
  unpaid: number
}) {
  const router = useRouter()
  const storedE = useRate('electric')
  const storedW = useRate('water')
  const [eDraft, setEDraft] = useState<string | null>(null)
  const [wDraft, setWDraft] = useState<string | null>(null)
  const eRate = eDraft ?? storedE
  const wRate = wDraft ?? storedW
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ created: number; errors: { room: string; reason: string }[] } | null>(null)

  async function handleGenerate() {
    // การออกซ้ำจะคำนวณบิลที่ยังไม่จ่ายใหม่ ถามก่อน
    if (unpaid > 0 && !window.confirm(`บิลที่ยังไม่จ่าย ${unpaid} ใบจะถูกคำนวณใหม่ และเลื่อนวันครบกำหนดเป็นอีก 7 วัน ดำเนินการต่อ?`)) return

    setError(null)
    setResult(null)
    setLoading(true)
    saveRates(eRate, wRate)

    const res = await fetch('/api/admin/generate-bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year, electric_rate: eRate, water_rate: wRate }),
    })

    const body = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(body.error ?? 'Something went wrong')
      return
    }

    setResult({ created: body.bills.length, errors: body.errors })
    router.refresh()
  }

  const title = ready > 0 ? `พร้อมออกบิล ${ready} ห้อง` : missing > 0 ? `รอจดมิเตอร์อีก ${missing} ห้อง` : unpaid > 0 ? 'ออกบิลครบแล้ว' : 'ไม่มีห้องที่ต้องออกบิล'
  const button = ready > 0 ? `ออกบิล ${ready} ห้อง` : unpaid > 0 ? 'คำนวณบิลใหม่' : 'ออกบิล'
  const rates = [
    { label: 'ค่าไฟ', icon: Zap, value: eRate, set: setEDraft, tone: 'text-lp-orange-strong' },
    { label: 'ค่าน้ำ', icon: Droplet, value: wRate, set: setWDraft, tone: 'text-[#3567a8]' },
  ]

  return (
    <section aria-labelledby="generate-title" className="flex h-full flex-col gap-4 rounded-3xl border border-[#ffdcc0] bg-[#fff6ee] p-5 shadow-lp">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-lp-orange-strong">
          <ReceiptText size={22} />
        </span>
        <div>
          <h2 id="generate-title" className="text-lg font-bold text-lp-ink">{title}</h2>
          {missing > 0 ? (
            <Link href={`/admin/meters?month=${month}&year=${year}`} className="text-sm font-semibold text-lp-orange-strong underline underline-offset-4">
              ไปจดมิเตอร์
            </Link>
          ) : (
            <p className="text-sm">อัตราเดียวกับหน้ามิเตอร์</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {rates.map(({ label, icon: Icon, value, set, tone }) => (
          <label key={label} className="rounded-2xl bg-white px-3 py-2 text-xs focus-within:ring-2 focus-within:ring-lp-orange">
            <span className="flex items-center gap-1"><Icon size={13} aria-hidden className={tone} /> {label} (฿/หน่วย)</span>
            <input type="number" min={0} step={0.5} value={value} onChange={e => set(e.target.value)} className="w-full bg-transparent text-xl font-bold text-lp-ink outline-none" />
          </label>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading || !eRate || !wRate || (ready === 0 && unpaid === 0)}
        className="mt-auto min-h-11 w-full cursor-pointer rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'กำลังออกบิล…' : button}
      </button>

      {error && <p role="alert" className="rounded-2xl bg-[#fdecec] px-4 py-2.5 text-sm text-[#b02222]">{error}</p>}

      {result && (
        <div role="status" className="rounded-2xl bg-white p-3 text-sm">
          <p className="font-semibold text-lp-ink">
            ออกบิลสำเร็จ {result.created} ห้อง
            {result.errors.length > 0 && ` · ข้าม ${result.errors.length} ห้อง`}
          </p>
          {result.errors.map((err, i) => (
            <p key={i} className="mt-1 flex items-center gap-1.5 text-xs text-[#92500a]">
              <AlertCircle size={12} aria-hidden /> ห้อง {err.room}: {err.reason}
            </p>
          ))}
        </div>
      )}
    </section>
  )
}
