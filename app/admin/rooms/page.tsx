import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Wrench, DoorOpen, Plus, Wallet } from 'lucide-react'
import type { Room } from '@/lib/types/database'
import { notoSansThai } from '@/components/landing/font'
import RoomsBoard, { type RoomTenant } from './RoomsBoard'

export default async function RoomsPage() {
  const supabase = await createClient()

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const [{ data: roomsRaw }, { data: tenantsRaw }, { data: readingsRaw }] = await Promise.all([
    supabase.from('rooms').select('*').order('room_number'),
    supabase.from('tenants').select('room_id, move_in_date, profiles(full_name)').eq('status', 'active'),
    supabase
      .from('meter_readings')
      .select('room_id, meter_type, units_used')
      .eq('reading_month', currentMonth)
      .eq('reading_year', currentYear) as unknown as Promise<{ data: { room_id: string; meter_type: string; units_used: number }[] | null }>,
  ])

  const rooms = ((roomsRaw ?? []) as Room[]).sort((a, b) => a.room_number.localeCompare(b.room_number, 'th', { numeric: true }))

  const summary = {
    total: rooms.length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    available: rooms.filter(r => r.status === 'available').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length,
  }
  const occupancy = summary.total ? Math.round((summary.occupied / summary.total) * 100) : 0
  const monthlyRentRevenue = rooms
    .filter(r => r.status === 'occupied')
    .reduce((sum, r) => sum + r.rent_price, 0)

  // ส่งให้เบราว์เซอร์เฉพาะชื่อกับวันเข้าพัก
  type TenantRow = { room_id: string; move_in_date: string; profiles: { full_name: string | null } | { full_name: string | null }[] | null }
  const tenantByRoom: Record<string, RoomTenant> = Object.fromEntries(
    ((tenantsRaw ?? []) as unknown as TenantRow[]).map(t => [
      t.room_id,
      { move_in_date: t.move_in_date, full_name: (Array.isArray(t.profiles) ? t.profiles[0] : t.profiles)?.full_name ?? null },
    ])
  )

  const readingsByRoom: Record<string, { electric?: number; water?: number }> = {}
  for (const r of readingsRaw ?? []) {
    if (!readingsByRoom[r.room_id]) readingsByRoom[r.room_id] = {}
    if (r.meter_type === 'electric') readingsByRoom[r.room_id].electric = r.units_used
    else readingsByRoom[r.room_id].water = r.units_used
  }

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-7xl p-5 sm:p-8`}>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">จัดการห้องพัก</h1>
          <p className="mt-1 text-sm">ดูสถานะห้องและจัดการผู้เช่าแบบเรียลไทม์</p>
        </div>
        <Link
          href="/admin/rooms/new"
          className="group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]"
        >
          <Plus size={16} className="transition-transform duration-300 group-hover:rotate-90" />
          เพิ่มห้องพัก
        </Link>
      </header>

      <section aria-label="สรุปห้องพัก" className="mb-6 flex flex-col gap-4 rounded-3xl border border-lp-line bg-white p-4 shadow-lp sm:p-5 md:flex-row md:items-center md:gap-8">
        <div className="flex items-center gap-4">
          {/* วงแหวนอัตราเข้าพัก */}
          <div
            aria-hidden
            className="grid size-20 shrink-0 place-items-center rounded-full"
            style={{ background: `conic-gradient(var(--color-lp-orange) ${occupancy}%, var(--color-lp-peach) 0)` }}
          >
            <span className="grid size-14 place-items-center rounded-full bg-white text-base font-bold text-lp-ink">{occupancy}%</span>
          </div>
          <div>
            <p className="text-lg font-bold text-lp-ink">มีผู้เช่า {summary.occupied} จาก {summary.total} ห้อง</p>
            <p className="text-sm">อัตราการเข้าพักตอนนี้</p>
          </div>
        </div>

        <dl className="flex gap-6 border-t border-lp-line pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <div>
            <dt className="flex items-center gap-1.5 text-sm"><DoorOpen size={15} aria-hidden className="text-[#2f8a5b]" /> ว่าง</dt>
            <dd className="text-2xl font-bold text-lp-ink">{summary.available}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-sm"><Wrench size={15} aria-hidden className="text-[#31508f]" /> ซ่อมบำรุง</dt>
            <dd className="text-2xl font-bold text-lp-ink">{summary.maintenance}</dd>
          </div>
        </dl>

        <div className="flex items-center gap-3 rounded-2xl bg-lp-peach/60 px-5 py-3 md:ml-auto">
          <Wallet aria-hidden size={28} className="shrink-0 text-lp-orange-strong" />
          <div>
            <p className="text-sm">ค่าเช่ารวมต่อเดือน</p>
            <p className="text-2xl font-bold text-lp-orange-strong">฿{monthlyRentRevenue.toLocaleString('th-TH')}</p>
          </div>
        </div>
      </section>

      <RoomsBoard rooms={rooms} tenantByRoom={tenantByRoom} readingsByRoom={readingsByRoom} />
    </div>
  )
}
