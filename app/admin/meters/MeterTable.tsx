'use client'

// ตารางมิเตอร์ (จอกว้าง) และการ์ดย่อ (จอแคบ)
import { Fragment } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Droplet, Zap } from 'lucide-react'
import type { MeterReading } from '@/lib/types/database'

type RoomRow = { id: string; room_number: string; floor: number | null; status: string }

export default function MeterTable({
  rooms,
  readingsByRoom,
  prevByRoom,
  ocrDraftByRoom,
  month,
  year,
}: {
  rooms: RoomRow[]
  readingsByRoom: Record<string, { electric?: MeterReading; water?: MeterReading }>
  prevByRoom: Record<string, { electric?: number; water?: number }>
  ocrDraftByRoom: Record<string, { electric?: number; water?: number }>
  month: number
  year: number
}) {
  const router = useRouter()
  if (rooms.length === 0) {
    return <p className="rounded-3xl border-2 border-dashed border-lp-orange/40 bg-white p-12 text-center text-sm">ยังไม่มีห้องพัก เพิ่มห้องก่อนบันทึกมิเตอร์</p>
  }

  const rows = rooms.map(room => {
    const e = readingsByRoom[room.id]?.electric
    const w = readingsByRoom[room.id]?.water
    const hasReading = !!(e || w)
    const method = e?.input_method ?? w?.input_method
    const draft = ocrDraftByRoom[room.id]
    const hasDraft = !hasReading && (draft?.electric != null || draft?.water != null)
    // ฟอร์มกรอกรับเฉพาะห้องที่มีผู้เช่า
    const editable = room.status === 'occupied'

    const badge = hasReading
      ? { label: method === 'ocr' ? 'จดแล้ว (OCR)' : 'จดแล้ว', tone: 'bg-[#dcefe3] text-[#1f6b47]' }
      : hasDraft
        ? { label: 'รอตรวจ (OCR)', tone: 'bg-[#fef3c7] text-[#92500a]' }
        : editable
          ? { label: 'ยังไม่จด', tone: 'bg-[#fdecec] text-[#b02222]' }
          : { label: 'ไม่มีผู้เช่า', tone: 'bg-lp-bg text-lp-body' }

    const meters = [
      { ...METERS[0], saved: e, prev: e ? e.previous_reading : prevByRoom[room.id]?.electric, current: e ? e.current_reading : draft?.electric },
      { ...METERS[1], saved: w, prev: w ? w.previous_reading : prevByRoom[room.id]?.water, current: w ? w.current_reading : draft?.water },
    ]

    return {
      room,
      editable,
      meters,
      href: `/admin/meters/new?month=${month}&year=${year}&room=${room.id}`,
      action: `${hasReading ? 'แก้ไข' : hasDraft ? 'ตรวจสอบ' : 'กรอก'}มิเตอร์ห้อง ${room.room_number}`,
      badge: <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${badge.tone}`}>{badge.label}</span>,
    }
  })

  return (
    <>
      <div className="hidden overflow-x-auto rounded-3xl border border-lp-line bg-white shadow-lp lg:block">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr>
              <th rowSpan={2} className="w-32 bg-[#f6f8fc] px-5 text-left font-bold text-lp-ink">ห้อง</th>
              {METERS.map(({ name, icon: Icon, tone, head }) => (
                <th key={name} colSpan={3} className={`py-2.5 font-bold ${tone} ${head}`}>
                  <span className="inline-flex items-center gap-1.5"><Icon size={15} aria-hidden /> {name}</span>
                </th>
              ))}
              <th rowSpan={2} className="w-48 bg-[#f6f8fc] px-4 text-center font-bold text-lp-ink">สถานะ</th>
            </tr>
            <tr className="text-xs">
              {METERS.map(({ name, head }) =>
                ['ก่อน', 'หลัง', 'หน่วยที่ใช้'].map(label => (
                  <th key={name + label} className={`px-3 pb-2 text-right font-medium ${head}`}>{label}</th>
                ))
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-lp-line border-t border-lp-line">
            {rows.map(({ room, editable, meters, href, action, badge }) => (
              <tr
                key={room.id}
                onClick={editable ? () => router.push(href) : undefined}
                className={editable ? 'group cursor-pointer transition-colors hover:bg-lp-peach/30' : ''}
              >
                <th scope="row" className="whitespace-nowrap bg-[#fafbfe] px-5 py-3 text-left text-base font-bold text-lp-ink group-hover:text-lp-orange-strong">
                  {editable ? (
                    <Link href={href} aria-label={action} onClick={event => event.stopPropagation()}>ห้อง {room.room_number}</Link>
                  ) : (
                    <>ห้อง {room.room_number}</>
                  )}
                </th>
                {meters.map(({ name, tone, saved, prev, current }) => (
                  <Fragment key={name}>
                    <td className="px-3 text-right">{prev ?? '—'}</td>
                    <td className="px-3 text-right">
                      {current == null ? '—' : saved
                        ? <span className="font-semibold text-lp-ink">{current}</span>
                        : <span className="rounded-md bg-[#fef3c7] px-2 py-0.5 font-semibold text-[#92500a]" title="AI อ่านได้ ยังไม่ยืนยัน">{current}</span>}
                    </td>
                    <td className={`px-3 text-right text-base font-bold ${tone}`}>{saved ? saved.units_used : '—'}</td>
                  </Fragment>
                ))}
                <td className="bg-[#fafbfe] px-4 text-center">{badge}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {rows.map(({ room, editable, meters, href, action, badge }) => (
          <li key={room.id} className="relative rounded-3xl border border-lp-line bg-white p-4 shadow-lp">
            {editable && <Link href={href} aria-label={action} className="absolute inset-0 rounded-3xl" />}
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-base font-bold text-lp-ink">ห้อง {room.room_number}</span>
              {badge}
            </div>
            <dl className="space-y-1.5 text-sm tabular-nums">
              {meters.map(({ name, icon: Icon, tone, head, saved, prev, current }) => (
                <div key={name} className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 ${head}`}>
                  <dt className={`inline-flex items-center gap-1 font-semibold ${tone}`}><Icon size={14} aria-hidden /> {name}</dt>
                  <dd>
                    {prev ?? '—'} → <span className={saved || current == null ? 'text-lp-ink' : 'rounded-md bg-[#fef3c7] px-1.5 text-[#92500a]'}>{current ?? '—'}</span>
                  </dd>
                  <dd className={`w-16 text-right font-bold ${tone}`}>{saved ? `${saved.units_used} หน่วย` : '—'}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  )
}

const METERS = [
  { name: 'ไฟ', icon: Zap, tone: 'text-lp-orange-strong', head: 'bg-[#fff6ee]' },
  { name: 'น้ำ', icon: Droplet, tone: 'text-[#3567a8]', head: 'bg-[#f3f8fe]' },
]
