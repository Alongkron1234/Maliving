'use client'

// ฟอร์มเพิ่ม/แก้ไขห้อง: หน้าห้องด้านข้างเปลี่ยนตามค่าที่กรอก
import { useState } from 'react'
import Link from 'next/link'
import { Check, DoorOpen, Lock, UserRound, Wrench } from 'lucide-react'
import RoomFront from '@/components/admin/RoomFront'
import type { RoomStatus } from '@/lib/types/database'

export type RoomValues = { room_number: string; floor: number | null; rent_price: number; status: RoomStatus }

const statusInfo = {
  available:   { label: 'ว่าง',       icon: DoorOpen,  on: 'border-[#2f8a5b] bg-[#dcefe3] text-[#1f6b47]' },
  occupied:    { label: 'มีผู้เช่า',  icon: UserRound, on: 'border-lp-orange bg-lp-peach text-lp-orange-strong' },
  maintenance: { label: 'ซ่อมบำรุง', icon: Wrench,    on: 'border-[#31508f] bg-[#e3e9f8] text-[#31508f]' },
}

const inputClass =
  'w-full h-12 px-4 bg-white border border-lp-line rounded-2xl text-base text-lp-ink outline-none transition-all ' +
  'placeholder:text-lp-body/60 focus:border-lp-orange focus:ring-4 focus:ring-lp-peach'

export default function RoomForm({
  initial,
  statuses,
  lockedStatus,
  lockedReason,
  people = 0,
  cancelHref,
  submitLabel,
  busyLabel,
  onSubmit,
}: {
  initial: { room_number: string; floor: number | null; rent_price: number | null; status: RoomStatus }
  statuses: RoomStatus[]
  lockedStatus?: RoomStatus
  lockedReason?: string
  people?: number
  cancelHref: string
  submitLabel: string
  busyLabel: string
  /** คืนข้อความ error ถ้าบันทึกไม่สำเร็จ */
  onSubmit: (values: RoomValues) => Promise<string | null>
}) {
  const [number, setNumber] = useState(initial.room_number)
  const [floor, setFloor] = useState(initial.floor != null ? String(initial.floor) : '')
  const [rent, setRent] = useState(initial.rent_price != null ? String(initial.rent_price) : '')
  const [status, setStatus] = useState<RoomStatus>(initial.status)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const message = await onSubmit({
      room_number: number.trim(),
      floor: floor ? parseInt(floor) : null,
      rent_price: parseInt(rent),
      status,
    })
    if (message) {
      setError(message)
      setLoading(false)
    }
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <form onSubmit={handleSubmit} className="order-2 rounded-3xl border border-lp-line bg-white p-6 shadow-lp md:order-1">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-lp-ink">เลขห้อง</span>
            <input type="text" required value={number} onChange={e => setNumber(e.target.value)} placeholder="เช่น 9" className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-lp-ink">ชั้น</span>
            <select value={floor} onChange={e => setFloor(e.target.value)} className={inputClass}>
              <option value="">ไม่ระบุชั้น</option>
              {Array.from({ length: 10 }, (_, i) => i + 1).map(f => (
                <option key={f} value={f}>ชั้น {f}</option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-semibold text-lp-ink">ค่าเช่ารายเดือน</span>
            <span className="relative block">
              <span aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-lp-orange-strong">฿</span>
              <input type="number" required min="1" value={rent} onChange={e => setRent(e.target.value)} placeholder="0" className={`${inputClass} pl-9`} />
            </span>
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold text-lp-ink">สถานะ</legend>
            <div className="flex gap-2">
              {statuses.map(value => {
                const info = statusInfo[value]
                const locked = value === lockedStatus
                const selected = status === value
                const Icon = locked ? Lock : selected ? Check : info.icon
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={locked}
                    aria-pressed={selected}
                    onClick={() => setStatus(value)}
                    title={locked ? lockedReason : undefined}
                    className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-2 text-sm font-semibold ${
                      locked
                        ? 'cursor-not-allowed border-lp-line bg-lp-bg text-lp-body/60'
                        : `cursor-pointer active:scale-95 ${selected ? info.on : 'border-lp-line bg-white text-lp-body hover:border-lp-orange'}`
                    }`}
                  >
                    <Icon size={18} aria-hidden />
                    {info.label}
                  </button>
                )
              })}
            </div>
            {lockedReason && <p className="mt-2 text-xs">{lockedReason}</p>}
          </fieldset>
        </div>

        {error && <p role="alert" className="mt-5 rounded-2xl bg-[#fdecec] px-4 py-2.5 text-sm text-[#b02222]">{error}</p>}

        <div className="mt-6 flex justify-end gap-3 border-t border-lp-line pt-5">
          <Link href={cancelHref} className="inline-flex min-h-11 items-center rounded-full border border-lp-line px-6 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/40">
            ยกเลิก
          </Link>
          <button type="submit" disabled={loading} className="min-h-11 cursor-pointer rounded-full bg-lp-orange-strong px-6 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009] disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? busyLabel : submitLabel}
          </button>
        </div>
      </form>

      <aside aria-label="ตัวอย่างหน้าห้อง" className="group order-1 overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp md:sticky md:top-6 md:order-2">
        <RoomFront number={number.trim() || '?'} floor={floor ? parseInt(floor) : null} status={status} people={status === 'available' ? 0 : people} />
        <div className="p-4 text-center">
          <p><b className="text-2xl text-lp-ink">฿{(parseInt(rent) || 0).toLocaleString('th-TH')}</b> <span className="text-sm">/เดือน</span></p>
          <p className="text-xs">ตัวอย่างหน้าห้อง เปลี่ยนตามที่กรอก</p>
        </div>
      </aside>
    </div>
  )
}
