'use client'

import { useState } from 'react'
import { Check, Droplet, Zap } from 'lucide-react'
import { saveRates, useRate } from '@/lib/rates'

export default function RateSettings() {
  const storedE = useRate('electric')
  const storedW = useRate('water')
  // null = ยังไม่ได้แก้ ใช้ค่าที่บันทึกไว้
  const [eDraft, setEDraft] = useState<string | null>(null)
  const [wDraft, setWDraft] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const eRate = eDraft ?? storedE
  const wRate = wDraft ?? storedW

  function handleSave() {
    saveRates(eRate, wRate)
    setEDraft(null)
    setWDraft(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const fields = [
    { label: 'ค่าไฟ', icon: Zap, value: eRate, set: setEDraft, tone: 'text-lp-orange-strong' },
    { label: 'ค่าน้ำ', icon: Droplet, value: wRate, set: setWDraft, tone: 'text-[#31508f]' },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      {fields.map(({ label, icon: Icon, value, set, tone }) => (
        <label key={label} className="flex h-11 items-center gap-1.5 rounded-full border border-lp-line bg-white px-4 text-sm focus-within:border-lp-orange">
          <Icon size={15} aria-hidden className={tone} />
          {label}
          <input type="number" min={0} step={0.5} value={value} onChange={e => set(e.target.value)} className="w-12 bg-transparent text-center text-base font-bold text-lp-ink outline-none" />
          ฿/หน่วย
        </label>
      ))}
      <button
        onClick={handleSave}
        className={`flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition-colors ${
          saved ? 'bg-[#dcefe3] text-[#1f6b47]' : 'border border-lp-line bg-white text-lp-ink hover:border-lp-orange hover:bg-lp-peach/40'
        }`}
      >
        {saved ? <><Check size={15} /> บันทึกแล้ว</> : 'บันทึกอัตรา'}
      </button>
    </div>
  )
}
