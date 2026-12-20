import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Gauge, ReceiptText, Wallet } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import MonthFilter from '@/components/admin/MonthFilter'
import { getEffectiveBillStatus } from '@/lib/bills'
import { THAI_MONTHS } from '@/lib/months'
import type { Bill } from '@/lib/types/database'
import GenerateBillsPanel from './GenerateBillsPanel'
import BillsTable, { type BillRow } from './BillsTable'

type RoomRow = { id: string; room_number: string; floor: number | null; rent_price: number }
type TenantRow = { id: string; room_id: string; move_in_date: string; profiles: { full_name: string } | null }
type ReadingRow = { room_id: string; meter_type: 'electric' | 'water'; units_used: number }

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const { month: monthStr, year: yearStr } = await searchParams
  const now = new Date()
  const month = parseInt(monthStr ?? String(now.getMonth() + 1))
  const year = parseInt(yearStr ?? String(now.getFullYear()))

  const supabase = await createClient()

  const [{ data: rawRooms }, { data: rawTenants }, { data: rawBills }, { data: rawReadings }] = await Promise.all([
    supabase.from('rooms').select('id, room_number, floor, rent_price').order('room_number'),
    supabase
      .from('tenants')
      .select('id, room_id, move_in_date, profiles(full_name)')
      .eq('status', 'active')
      .order('move_in_date', { ascending: true }),
    supabase
      .from('bills')
      .select('*')
      .eq('billing_month', month)
      .eq('billing_year', year),
    supabase
      .from('meter_readings')
      .select('room_id, meter_type, units_used')
      .eq('reading_month', month)
      .eq('reading_year', year),
  ])

  const rooms: RoomRow[] = (rawRooms as unknown as RoomRow[]) ?? []
  const tenants: TenantRow[] = (rawTenants as unknown as TenantRow[]) ?? []
  const bills: Bill[] = (rawBills as unknown as Bill[]) ?? []
  const readings: ReadingRow[] = (rawReadings as unknown as ReadingRow[]) ?? []

  // Earliest active tenant per room
  const tenantByRoom: Record<string, { full_name: string }> = {}
  for (const t of tenants) {
    if (!tenantByRoom[t.room_id] && t.profiles) {
      tenantByRoom[t.room_id] = { full_name: t.profiles.full_name }
    }
  }

  const billByRoom: Record<string, Bill> = {}
  for (const b of bills) billByRoom[b.room_id] = b

  const readingTypesByRoom: Record<string, Set<'electric' | 'water'>> = {}
  const unitsByRoom: Record<string, { electric?: number; water?: number }> = {}
  for (const r of readings) {
    if (!readingTypesByRoom[r.room_id]) readingTypesByRoom[r.room_id] = new Set()
    readingTypesByRoom[r.room_id].add(r.meter_type)
    if (!unitsByRoom[r.room_id]) unitsByRoom[r.room_id] = {}
    unitsByRoom[r.room_id][r.meter_type] = r.units_used
  }

  const rows: BillRow[] = rooms
    .slice()
    .sort((a, b) => a.room_number.localeCompare(b.room_number, 'th', { numeric: true }))
    .map(room => {
      const bill = billByRoom[room.id]
      const tenant = tenantByRoom[room.id]?.full_name ?? null
      const types = readingTypesByRoom[room.id]
      return {
        roomId: room.id,
        room: room.room_number,
        floor: room.floor,
        tenant,
        rent: bill ? bill.rent_amount : room.rent_price,
        units: unitsByRoom[room.id] ?? {},
        bill: bill ? { id: bill.id, electric: bill.electric_amount, water: bill.water_amount, total: bill.total_amount, status: bill.status } : null,
        state: bill ? getEffectiveBillStatus(bill) : !tenant ? 'vacant' : types?.has('electric') && types?.has('water') ? 'ready' : 'missing',
      }
    })

  const occupied = rows.filter(r => r.tenant)
  const metered = occupied.filter(r => r.units.electric != null && r.units.water != null).length
  const issued = rows.filter(r => r.bill)
  const paid = issued.filter(r => r.state === 'paid')
  const total = (list: BillRow[]) => list.reduce((sum, r) => sum + (r.bill?.total ?? 0), 0)
  const billedAmount = total(issued)
  const paidAmount = total(paid)
  const overdue = rows.filter(r => r.state === 'overdue').length
  const percent = billedAmount ? Math.round((paidAmount / billedAmount) * 100) : 0
  const period = `${THAI_MONTHS[month - 1]} ${year + 543}`
  const steps = [
    { label: 'จดมิเตอร์', icon: Gauge, done: metered, of: occupied.length, href: `/admin/meters?month=${month}&year=${year}` },
    { label: 'ออกบิล', icon: ReceiptText, done: issued.length, of: occupied.length, href: undefined },
    { label: 'รับชำระ', icon: Wallet, done: paid.length, of: issued.length, href: '/admin/payments' },
  ]

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-7xl p-5 sm:p-8`}>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">บิลค่าเช่า</h1>
          <p className="mt-1 text-sm">ประจำเดือน{period}</p>
        </div>
        <MonthFilter path="/admin/bills" currentMonth={month} currentYear={year} />
      </header>

      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section aria-label="สรุปยอดเดือนนี้" className="lp-rise flex flex-col gap-5 rounded-3xl border border-lp-line bg-white p-5 shadow-lp">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm">ยอดบิลรวมเดือนนี้</p>
              <p className="text-4xl font-bold tabular-nums text-lp-ink">฿{billedAmount.toLocaleString('th-TH')}</p>
            </div>
            <div className="flex gap-3">
              <p className="rounded-2xl bg-[#dcefe3] px-4 py-2 text-[#1f6b47]">
                <span className="block text-xs">เก็บได้แล้ว</span>
                <b className="text-xl tabular-nums">฿{paidAmount.toLocaleString('th-TH')}</b>
              </p>
              <p className={`rounded-2xl px-4 py-2 ${overdue > 0 ? 'bg-[#fdecec] text-[#b02222]' : 'bg-lp-bg'}`}>
                <span className="block text-xs">ค้างชำระ{overdue > 0 ? ` (เกินกำหนด ${overdue})` : ''}</span>
                <b className="text-xl tabular-nums">฿{(billedAmount - paidAmount).toLocaleString('th-TH')}</b>
              </p>
            </div>
          </div>

          <div>
            <div role="progressbar" aria-label="เก็บเงินได้" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-3 overflow-hidden rounded-full bg-lp-peach">
              <div className="h-full rounded-full bg-[#2f8a5b] transition-[width] duration-700" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-right text-xs">เก็บได้ {percent}%</p>
          </div>

          <ol className="mt-auto grid grid-cols-3 gap-2">
            {steps.map(({ label, icon: Icon, done, of, href }, i) => {
              const complete = of > 0 && done >= of
              const body = (
                <>
                  <span aria-hidden className={`grid size-10 place-items-center rounded-full ${complete ? 'bg-[#2f8a5b] text-white' : 'bg-lp-peach text-lp-orange-strong'}`}>
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-semibold text-lp-ink">{i + 1}. {label}</span>
                  <span className="text-xs tabular-nums">{done} จาก {of} ห้อง</span>
                </>
              )
              const box = 'flex h-full flex-col items-center gap-1 rounded-2xl bg-lp-bg p-3 text-center'
              return (
                <li key={label}>
                  {href ? <Link href={href} className={`${box} transition-colors hover:bg-lp-peach/60`}>{body}</Link> : <div className={box}>{body}</div>}
                </li>
              )
            })}
          </ol>
        </section>

        <GenerateBillsPanel
          month={month}
          year={year}
          ready={rows.filter(r => r.state === 'ready').length}
          missing={rows.filter(r => r.state === 'missing').length}
          unpaid={issued.length - paid.length}
        />
      </div>

      <BillsTable rows={rows} month={month} year={year} period={period} />
    </div>
  )
}
