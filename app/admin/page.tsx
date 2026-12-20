import { createClient } from '@/lib/supabase/server'
import { getEffectiveBillStatus } from '@/lib/bills'
import DashboardView, { type DashboardData } from '@/components/admin/DashboardView'
import type { RoomTile } from '@/components/admin/Building'

const MONTH_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

export default async function AdminDashboard() {
  const supabase = await createClient()

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const firstOfMonth = new Date(currentYear, now.getMonth(), 1).toISOString()
  const firstOfNextMonth = new Date(currentYear, now.getMonth() + 1, 1).toISOString()

  // 5-month window (this month + 4 before) for the revenue trend chart
  const trendStart = new Date(currentYear, now.getMonth() - 4, 1).toISOString()

  const [
    { data: rooms },
    { data: unpaidBills },
    { data: paymentsThisMonth },
    { data: openMaintenance },
    { count: maintenanceCount },
    { count: highPriorityCount },
    { count: tenantCount },
    { data: activeTenants },
    { data: readingsThisMonth },
    { data: billsThisMonth },
    { data: trendPayments },
    { data: trendReadings },
    { data: recentPayments },
    { data: latestAnnouncements },
  ] = await Promise.all([
    supabase.from('rooms').select('id, room_number, floor, rent_price, status').order('room_number') as unknown as Promise<{ data: { id: string; room_number: string; floor: number | null; rent_price: number; status: string }[] | null }>,
    supabase.from('bills').select('total_amount, due_date').eq('status', 'unpaid') as unknown as Promise<{ data: { total_amount: number; due_date: string | null }[] | null }>,
    supabase.from('payments').select('amount').eq('status', 'confirmed').gte('paid_at', firstOfMonth).lt('paid_at', firstOfNextMonth) as unknown as Promise<{ data: { amount: number }[] | null }>,
    supabase.from('maintenance_requests').select('id, title, priority, rooms(room_number)').in('status', ['open', 'in_progress']).order('created_at', { ascending: false }).limit(3) as unknown as Promise<{ data: { id: string; title: string; priority: string; rooms: { room_number: string } | null }[] | null }>,
    supabase.from('maintenance_requests').select('*', { count: 'exact', head: true }).in('status', ['open', 'in_progress']),
    supabase.from('maintenance_requests').select('*', { count: 'exact', head: true }).in('status', ['open', 'in_progress']).eq('priority', 'high'),
    supabase.from('tenants').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('tenants').select('room_id, profiles(full_name)').eq('status', 'active') as unknown as Promise<{ data: { room_id: string; profiles: { full_name: string } | null }[] | null }>,
    supabase.from('meter_readings').select('room_id, meter_type').eq('reading_month', currentMonth).eq('reading_year', currentYear) as unknown as Promise<{ data: { room_id: string; meter_type: string }[] | null }>,
    supabase.from('bills').select('room_id, status, due_date, total_amount').eq('billing_month', currentMonth).eq('billing_year', currentYear) as unknown as Promise<{ data: { room_id: string; status: string; due_date: string | null; total_amount: number }[] | null }>,
    supabase.from('payments').select('amount, paid_at').eq('status', 'confirmed').gte('paid_at', trendStart) as unknown as Promise<{ data: { amount: number; paid_at: string }[] | null }>,
    supabase.from('meter_readings').select('meter_type, units_used, reading_month, reading_year').gte('reading_year', new Date(trendStart).getFullYear()) as unknown as Promise<{ data: { meter_type: string; units_used: number; reading_month: number; reading_year: number }[] | null }>,
    supabase.from('payments').select('id, amount, paid_at, bills(rooms(room_number))').eq('status', 'confirmed').order('paid_at', { ascending: false }).limit(4) as unknown as Promise<{ data: { id: string; amount: number; paid_at: string; bills: { rooms: { room_number: string } | null } | null }[] | null }>,
    supabase.from('announcements').select('id, title, is_pinned, created_at').order('is_pinned', { ascending: false }).order('created_at', { ascending: false }).limit(3) as unknown as Promise<{ data: { id: string; title: string; is_pinned: boolean; created_at: string }[] | null }>,
  ])

  const totalRooms = rooms?.length ?? 0
  const occupiedRooms = rooms?.filter(r => r.status === 'occupied').length ?? 0
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0

  const unpaidCount = unpaidBills?.length ?? 0
  const unpaidTotal = unpaidBills?.reduce((sum, b) => sum + (b.total_amount ?? 0), 0) ?? 0

  const overdueBills = (unpaidBills ?? []).filter(b => getEffectiveBillStatus({ status: 'unpaid', due_date: b.due_date }) === 'overdue')
  const overdueCount = overdueBills.length
  const overdueTotal = overdueBills.reduce((sum, b) => sum + (b.total_amount ?? 0), 0)

  const revenueThisMonth = paymentsThisMonth?.reduce((sum, p) => sum + (p.amount ?? 0), 0) ?? 0

  const namesByRoom = new Map<string, string[]>()
  for (const t of activeTenants ?? []) {
    const names = namesByRoom.get(t.room_id) ?? []
    if (t.profiles?.full_name) names.push(t.profiles.full_name)
    namesByRoom.set(t.room_id, names)
  }
  const readingTypesByRoom: Record<string, Set<string>> = {}
  for (const r of readingsThisMonth ?? []) {
    if (!readingTypesByRoom[r.room_id]) readingTypesByRoom[r.room_id] = new Set()
    readingTypesByRoom[r.room_id].add(r.meter_type)
  }
  const needsMeter = new Set(
    [...namesByRoom.keys()].filter(roomId => {
      const types = readingTypesByRoom[roomId]
      return !(types?.has('electric') && types?.has('water'))
    })
  )

  const billByRoom = new Map(
    (billsThisMonth ?? []).map(b => [b.room_id, { ...b, effective: getEffectiveBillStatus({ status: b.status as 'unpaid' | 'paid' | 'overdue', due_date: b.due_date }) }])
  )

  const tiles: RoomTile[] = [...(rooms ?? [])].sort((a, b) => a.room_number.localeCompare(b.room_number, 'th', { numeric: true })).map(room => {
    const bill = billByRoom.get(room.id)
    const state =
      bill?.effective === 'overdue' ? 'overdue'
      : room.status === 'available' ? 'vacant'
      : room.status === 'maintenance' ? 'maintenance'
      : !bill ? 'nobill'
      : bill.effective === 'paid' ? 'paid'
      : 'unpaid'
    return {
      id: room.id,
      number: room.room_number,
      floor: room.floor,
      rent: room.rent_price,
      state,
      tenants: namesByRoom.get(room.id) ?? [],
      amount: bill?.total_amount ?? null,
      needsMeter: needsMeter.has(room.id),
    }
  })

  // Last 5 months of revenue, oldest → newest
  const revenueByMonth: { label: string; total: number }[] = []
  for (let i = 4; i >= 0; i--) {
    const d = new Date(currentYear, now.getMonth() - i, 1)
    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1)
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    const total = (trendPayments ?? [])
      .filter(p => {
        const paidAt = new Date(p.paid_at)
        return paidAt >= monthStart && paidAt < monthEnd
      })
      .reduce((sum, p) => sum + p.amount, 0)
    revenueByMonth.push({ label: `${MONTH_SHORT[d.getMonth()]} ${String(d.getFullYear() + 543).slice(-2)}`, total })
  }

  const usageByMonth = revenueByMonth.map(({ label }, i) => {
    const d = new Date(currentYear, now.getMonth() - (4 - i), 1)
    const units = (type: string) => (trendReadings ?? [])
      .filter(r => r.meter_type === type && r.reading_month === d.getMonth() + 1 && r.reading_year === d.getFullYear())
      .reduce((sum, r) => sum + (r.units_used ?? 0), 0)
    return { label, electric: units('electric'), water: units('water') }
  })
  const shortDate = (iso: string) => new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
  const occupied = [...namesByRoom.keys()]

  const data: DashboardData = {
    thaiDate: now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    monthLabel: `${MONTH_SHORT[currentMonth - 1]} ${currentYear + 543}`,
    rooms: tiles,
    occupiedRooms,
    occupancyRate,
    tenantCount: tenantCount ?? 0,
    revenueThisMonth,
    revenueByMonth,
    unpaidCount,
    unpaidTotal,
    overdueCount,
    overdueTotal,
    maintenanceCount: maintenanceCount ?? 0,
    highPriorityCount: highPriorityCount ?? 0,
    openMaintenance: (openMaintenance ?? []).map(m => ({ id: m.id, title: m.title, priority: m.priority, room: m.rooms?.room_number ?? '—' })),
    missingMeterCount: needsMeter.size,
    cycle: {
      rooms: occupied.length,
      metered: occupied.length - needsMeter.size,
      billed: occupied.filter(id => billByRoom.has(id)).length,
      paid: occupied.filter(id => billByRoom.get(id)?.effective === 'paid').length,
    },
    usageByMonth,
    recentPayments: (recentPayments ?? []).map(p => ({ id: p.id, amount: p.amount, date: shortDate(p.paid_at), room: p.bills?.rooms?.room_number ?? '—' })),
    announcements: (latestAnnouncements ?? []).map(a => ({ id: a.id, title: a.title, date: shortDate(a.created_at), pinned: a.is_pinned })),
  }

  return <DashboardView data={data} />
}
