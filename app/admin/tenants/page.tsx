import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { MessageCircle, Plus } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import { stayedFor } from '@/lib/stayed'
import TenantsToolbar from './TenantsToolbar'
import TenantsBoard, { type TenantCard } from './TenantsBoard'

type TenantRow = {
  id: string
  move_in_date: string
  profiles: { full_name: string; phone: string | null; line_connected_at: string | null } | null
  rooms: { room_number: string; floor: number | null } | null
}

export default async function TenantsPage() {
  const supabase = await createClient()

  const { data: raw } = await supabase
    .from('tenants')
    .select('*, profiles(*), rooms(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tenants: TenantRow[] = ((raw as any) ?? []).slice()
  tenants.sort((a, b) => (a.rooms?.room_number ?? '').localeCompare(b.rooms?.room_number ?? '', 'th', { numeric: true }))

  const lineConnected = tenants.filter(t => t.profiles?.line_connected_at).length
  const percent = tenants.length ? Math.round((lineConnected / tenants.length) * 100) : 0
  const now = new Date()

  const cards: TenantCard[] = tenants.map(t => ({
    id: t.id,
    name: t.profiles?.full_name ?? null,
    phone: t.profiles?.phone ?? null,
    room: t.rooms?.room_number ?? null,
    floor: t.rooms?.floor ?? null,
    moveIn: new Date(t.move_in_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }),
    stayed: stayedFor(t.move_in_date, now),
    line: Boolean(t.profiles?.line_connected_at),
  }))

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-7xl p-5 sm:p-8`}>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">ข้อมูลผู้เช่า</h1>
          <p className="mt-1 text-sm">ผู้เช่าที่ยัง active อยู่ {tenants.length} คน จากทุกห้อง</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <TenantsToolbar tenants={tenants} />
          <Link href="/admin/tenants/new" className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]">
            <Plus size={16} className="transition-transform duration-300 group-hover:rotate-90" />
            เพิ่มผู้เช่า
          </Link>
        </div>
      </header>

      <section aria-label="การเชื่อมต่อ Line" className="mb-6 flex items-center gap-4 rounded-3xl border border-lp-line bg-white p-4 shadow-lp sm:p-5">
        <div aria-hidden className="grid size-20 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#2f8a5b ${percent}%, var(--color-lp-peach) 0)` }}>
          <span className="grid size-14 place-items-center rounded-full bg-white text-lp-orange-strong">
            <MessageCircle size={24} />
          </span>
        </div>
        <div>
          <p className="text-lg font-bold text-lp-ink">เชื่อม Line แล้ว {lineConnected} จาก {tenants.length} คน</p>
          <p className="text-sm">ผู้เช่าพิมพ์เบอร์โทรของตัวเองใน Line ของหอ ระบบจะเชื่อมให้และตอบยอดค้างชำระ</p>
        </div>
      </section>

      <TenantsBoard tenants={cards} />
    </div>
  )
}
