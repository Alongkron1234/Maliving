'use client'

// รายการบิล: ตาราง หรือใบบิลรายห้อง กรองตามสถานะได้
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronRight, ReceiptText, Table, Zap } from 'lucide-react'
import { billStatusConfig } from '@/lib/bills'
import type { BillStatus } from '@/lib/types/database'

export type BillRow = {
  roomId: string
  room: string
  floor: number | null
  tenant: string | null
  rent: number
  units: { electric?: number; water?: number }
  bill: { id: string; electric: number; water: number; total: number; status: BillStatus } | null
  state: BillStatus | 'ready' | 'missing' | 'vacant'
}

const stateBadge: Record<BillRow['state'], { label: string; className: string }> = {
  ...billStatusConfig,
  ready: { label: 'พร้อมออกบิล', className: 'bg-lp-peach text-lp-orange-strong' },
  missing: { label: 'รอจดมิเตอร์', className: 'bg-[#fdecec] text-[#b02222]' },
  vacant: { label: 'ไม่มีผู้เช่า', className: 'bg-lp-bg text-lp-body' },
}

const filters = [
  { key: 'all', label: 'ทั้งหมด', match: () => true },
  { key: 'due', label: 'ค้างชำระ', match: (r: BillRow) => r.state === 'unpaid' || r.state === 'overdue' },
  { key: 'paid', label: 'ชำระแล้ว', match: (r: BillRow) => r.state === 'paid' },
  { key: 'none', label: 'ยังไม่ออกบิล', match: (r: BillRow) => r.state === 'ready' || r.state === 'missing' },
]

const baht = (amount: number) => `฿${amount.toLocaleString('th-TH')}`

export default function BillsTable({ rows, month, year, period }: { rows: BillRow[]; month: number; year: number; period: string }) {
  const router = useRouter()
  const [view, setView] = useState<'table' | 'slips'>('table')
  const [filter, setFilter] = useState('all')
  const [generatingRoomId, setGeneratingRoomId] = useState<string | null>(null)

  async function handleGenerateOne(roomId: string) {
    setGeneratingRoomId(roomId)

    const electric_rate = localStorage.getItem('maliving_electric_rate') ?? '8'
    const water_rate = localStorage.getItem('maliving_water_rate') ?? '18'

    const res = await fetch('/api/admin/generate-bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month, year, electric_rate, water_rate, room_id: roomId }),
    })
    const body = await res.json()

    setGeneratingRoomId(null)

    if (!res.ok) {
      window.alert(body.error ?? 'Something went wrong')
      return
    }
    if (body.errors?.length > 0) {
      window.alert(body.errors[0].reason)
      return
    }

    router.refresh()
  }

  if (rows.length === 0) {
    return <p className="rounded-3xl border-2 border-dashed border-lp-orange/40 bg-white p-12 text-center text-sm">ยังไม่มีห้องพัก</p>
  }

  const visible = rows.filter(filters.find(f => f.key === filter)!.match)
  const billed = visible.filter(r => r.bill)

  const badge = (row: BillRow) => (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${stateBadge[row.state].className}`}>
      {stateBadge[row.state].label}
    </span>
  )
  const issue = (row: BillRow) => (
    <button
      onClick={event => {
        event.stopPropagation()
        handleGenerateOne(row.roomId)
      }}
      disabled={generatingRoomId === row.roomId}
      className="relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-lp-orange-strong px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#8f4009] disabled:opacity-60"
    >
      <Zap size={12} aria-hidden />
      {generatingRoomId === row.roomId ? 'กำลังออก…' : 'ออกบิล'}
    </button>
  )

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="กรองตามสถานะ" className="flex flex-wrap gap-2">
          {filters.map(f => (
            <button
              key={f.key}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                filter === f.key ? 'border-lp-orange bg-lp-peach text-lp-orange-strong' : 'border-lp-line bg-white hover:border-lp-orange'
              }`}
            >
              {f.label} <span className="tabular-nums opacity-70">{rows.filter(f.match).length}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="มุมมอง" className="hidden rounded-full border border-lp-line bg-white p-1 lg:flex">
          {([['table', 'ตาราง', Table], ['slips', 'ใบบิล', ReceiptText]] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${view === key ? 'bg-lp-orange-strong text-white' : 'hover:text-lp-ink'}`}
            >
              <Icon size={13} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && <p role="status" className="rounded-3xl border border-dashed border-lp-line p-10 text-center text-sm">ไม่มีห้องในสถานะนี้</p>}

      {visible.length > 0 && view === 'table' && (
        <div className="hidden overflow-x-auto rounded-3xl border border-lp-line bg-white shadow-lp lg:block">
          <table className="w-full text-sm tabular-nums">
            <thead className="border-b border-lp-line text-lp-ink">
              <tr>
                <th className="bg-[#f6f8fc] px-5 py-3 text-left">ห้อง</th>
                <th className="px-3 text-left">ผู้เช่า</th>
                <th className="px-3 text-right">ค่าเช่า</th>
                <th className="bg-[#fff6ee] px-3 text-right text-lp-orange-strong">ค่าไฟ</th>
                <th className="bg-[#f3f8fe] px-3 text-right text-[#3567a8]">ค่าน้ำ</th>
                <th className="px-3 text-right">รวม</th>
                <th className="bg-[#f6f8fc] px-4 text-center">สถานะ</th>
                <th className="w-28"><span className="sr-only">จัดการ</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lp-line">
              {visible.map(row => (
                <tr
                  key={row.roomId}
                  onClick={row.bill ? () => router.push(`/admin/bills/${row.bill!.id}`) : undefined}
                  className={row.bill ? 'group cursor-pointer transition-colors hover:bg-lp-peach/30' : ''}
                >
                  <th scope="row" className="whitespace-nowrap bg-[#fafbfe] px-5 py-3 text-left text-base font-bold text-lp-ink group-hover:text-lp-orange-strong">
                    {row.bill ? (
                      <Link href={`/admin/bills/${row.bill.id}`} onClick={event => event.stopPropagation()}>ห้อง {row.room}</Link>
                    ) : (
                      <>ห้อง {row.room}</>
                    )}
                  </th>
                  <td className="px-3">{row.tenant ?? '—'}</td>
                  <td className="px-3 text-right">{baht(row.rent)}</td>
                  {([['electric', 'text-lp-orange-strong'], ['water', 'text-[#3567a8]']] as const).map(([type, tone]) => (
                    <td key={type} className="px-3 text-right">
                      {row.bill ? <span className={`font-semibold ${tone}`}>{baht(row.bill[type])}</span> : '—'}
                      {row.units[type] != null && <span className="block text-xs opacity-70">{row.units[type]} หน่วย</span>}
                    </td>
                  ))}
                  <td className="px-3 text-right text-base font-bold text-lp-ink">{row.bill ? baht(row.bill.total) : '—'}</td>
                  <td className="bg-[#fafbfe] px-4 text-center">{badge(row)}</td>
                  <td className="pr-4 text-right">
                    {row.state === 'ready' ? issue(row) : row.bill && <ChevronRight size={16} aria-hidden className="ml-auto transition-transform group-hover:translate-x-1" />}
                  </td>
                </tr>
              ))}
            </tbody>
            {billed.length > 0 && (
              <tfoot className="border-t-2 border-lp-line bg-lp-bg font-bold text-lp-ink">
                <tr>
                  <th colSpan={2} scope="row" className="px-5 py-3 text-left">รวม {billed.length} บิล</th>
                  <td className="px-3 text-right">{baht(billed.reduce((sum, r) => sum + r.rent, 0))}</td>
                  <td className="px-3 text-right text-lp-orange-strong">{baht(billed.reduce((sum, r) => sum + r.bill!.electric, 0))}</td>
                  <td className="px-3 text-right text-[#3567a8]">{baht(billed.reduce((sum, r) => sum + r.bill!.water, 0))}</td>
                  <td className="px-3 text-right text-base">{baht(billed.reduce((sum, r) => sum + r.bill!.total, 0))}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {/* ใบบิล — จอแคบแสดงแบบนี้เสมอ */}
      <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${view === 'table' ? 'lg:hidden' : ''}`}>
        {visible.map((row, index) => (
          <li key={row.roomId} className="lp-rise group relative flex drop-shadow-[0_8px_18px_rgb(22_33_58/0.10)]" style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}>
            <div className={`flex w-full flex-col rounded-t-3xl bg-white p-4 pb-2 ${row.bill ? 'transition-transform duration-300 group-hover:-translate-y-1' : ''}`}>
              {row.bill && <Link href={`/admin/bills/${row.bill.id}`} aria-label={`ดูบิลห้อง ${row.room}`} className="absolute inset-0" />}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-lg font-bold text-lp-ink">ห้อง {row.room}</p>
                  <p className="truncate text-xs">{row.tenant ?? 'ไม่มีผู้เช่า'}</p>
                </div>
                {badge(row)}
              </div>
              <p className="mb-2 border-b border-dashed border-lp-line pb-2 text-xs">{period}</p>
              <dl className="space-y-1 text-sm tabular-nums">
                <div className="flex justify-between"><dt>ค่าเช่า</dt><dd>{baht(row.rent)}</dd></div>
                {([['electric', 'ค่าไฟ'], ['water', 'ค่าน้ำ']] as const).map(([type, label]) => (
                  <div key={type} className="flex justify-between">
                    <dt>{label}{row.units[type] != null && <span className="text-xs opacity-70"> ({row.units[type]} หน่วย)</span>}</dt>
                    <dd>{row.bill ? baht(row.bill[type]) : '—'}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-2 flex min-h-10 items-center justify-between border-t border-dashed border-lp-line pt-2">
                <span className="text-sm font-bold text-lp-ink">รวม</span>
                {row.bill ? <b className="text-2xl text-lp-orange-strong">{baht(row.bill.total)}</b> : row.state === 'ready' ? issue(row) : <span>—</span>}
              </div>
            </div>
            {/* ขอบใบเสร็จฉีก */}
            <span aria-hidden className={`absolute inset-x-0 top-full h-2.5 bg-[length:16px_10px] bg-[linear-gradient(135deg,#fff_25%,transparent_25%),linear-gradient(225deg,#fff_25%,transparent_25%)] bg-repeat-x ${row.bill ? 'transition-transform duration-300 group-hover:-translate-y-1' : ''}`} />
          </li>
        ))}
      </ul>
    </div>
  )
}
