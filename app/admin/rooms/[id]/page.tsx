import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, Phone, Plus, UserRound, Zap, Droplet, FileText } from 'lucide-react'
import type { Room, RoomStatus } from '@/lib/types/database'
import { billStatusConfig, getEffectiveBillStatus } from '@/lib/bills'
import { notoSansThai } from '@/components/landing/font'
import RoomFront from '@/components/admin/RoomFront'
import DeleteRoomButton from './DeleteRoomButton'

type TenantRow = {
  id: string
  move_in_date: string
  profiles: { full_name: string; phone: string | null } | { full_name: string; phone: string | null }[] | null
}

const panel = 'rounded-3xl border border-lp-line bg-white shadow-lp'
const thaiDate = (iso: string) => new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const [{ data: roomRaw }, { data: tenantsRaw }, { data: roomList }, { data: readings }, { data: bills }] = await Promise.all([
    supabase.from('rooms').select('*').eq('id', id).single(),
    supabase.from('tenants').select('*, profiles(*)').eq('room_id', id).eq('status', 'active'),
    supabase.from('rooms').select('id, room_number') as unknown as Promise<{ data: { id: string; room_number: string }[] | null }>,
    supabase.from('meter_readings').select('meter_type, units_used').eq('room_id', id).eq('reading_month', month).eq('reading_year', year) as unknown as Promise<{ data: { meter_type: string; units_used: number }[] | null }>,
    supabase.from('bills').select('status, due_date, total_amount').eq('room_id', id).eq('billing_month', month).eq('billing_year', year).limit(1) as unknown as Promise<{ data: { status: 'unpaid' | 'paid' | 'overdue'; due_date: string | null; total_amount: number }[] | null }>,
  ])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const room: Room | null = roomRaw as any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tenants: TenantRow[] = (tenantsRaw as any) ?? []

  if (!room) notFound()

  const ordered = [...(roomList ?? [])].sort((a, b) => a.room_number.localeCompare(b.room_number, 'th', { numeric: true }))
  const position = ordered.findIndex(r => r.id === room.id)
  const previous = ordered[position - 1]
  const next = ordered[position + 1]

  const electric = readings?.find(r => r.meter_type === 'electric')?.units_used
  const water = readings?.find(r => r.meter_type === 'water')?.units_used
  const bill = bills?.[0]
  const billStatus = bill ? billStatusConfig[getEffectiveBillStatus(bill)] : null
  const monthLabel = now.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })
  const navClass = 'inline-flex min-h-9 items-center gap-1 rounded-full border border-lp-line bg-white px-3 text-sm font-medium text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/40'

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-5xl p-5 sm:p-8`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/rooms" className="group inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong">
          <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
          กลับไปหน้าห้องพัก
        </Link>
        <nav aria-label="ห้องอื่น" className="flex gap-2">
          {previous && <Link href={`/admin/rooms/${previous.id}`} className={navClass}><ChevronLeft size={15} /> ห้อง {previous.room_number}</Link>}
          {next && <Link href={`/admin/rooms/${next.id}`} className={navClass}>ห้อง {next.room_number} <ChevronRight size={15} /></Link>}
        </nav>
      </div>

      <section className={`${panel} lp-rise group grid overflow-hidden md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}>
        <RoomFront number={room.room_number} floor={room.floor} status={room.status as RoomStatus} people={tenants.length} large />
        <div className="flex flex-col justify-between gap-5 p-6">
          <div>
            <h1 className="text-3xl font-bold text-lp-ink">ห้อง {room.room_number}</h1>
            <p className="mt-1 text-sm">{room.floor != null ? `ชั้น ${room.floor}` : 'ไม่ระบุชั้น'}</p>
            <p className="mt-4"><b className="text-4xl text-lp-ink">฿{room.rent_price.toLocaleString('th-TH')}</b> <span className="text-sm">ค่าเช่าต่อเดือน</span></p>
          </div>
          <div className="flex flex-wrap items-start gap-2.5">
            <Link href={`/admin/rooms/${room.id}/edit`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]">
              <Pencil size={15} />
              แก้ไขห้อง
            </Link>
            <DeleteRoomButton roomId={room.id} hasActiveTenants={tenants.length > 0} />
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section aria-labelledby="month" className={`${panel} lp-rise p-6`} style={{ animationDelay: '90ms' }}>
          <h2 id="month" className="mb-4 text-lg font-bold text-lp-ink">รอบ{monthLabel}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Meter icon={Zap} label="ไฟฟ้า" units={electric} tone="bg-[#fdf0c8] text-[#855400]" />
            <Meter icon={Droplet} label="น้ำประปา" units={water} tone="bg-[#e3e9f8] text-[#31508f]" />
          </div>
          <Link href="/admin/bills" className="mt-3 flex items-center gap-3 rounded-2xl border border-lp-line p-4 transition-colors hover:border-lp-orange hover:bg-lp-peach/30">
            <FileText size={20} aria-hidden className="shrink-0 text-lp-orange-strong" />
            <span className="flex-1 text-sm font-semibold text-lp-ink">
              {bill ? `บิล ฿${bill.total_amount.toLocaleString('th-TH')}` : 'ยังไม่ออกบิล'}
            </span>
            {billStatus && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${billStatus.className}`}>{billStatus.label}</span>}
            <ChevronRight size={16} aria-hidden />
          </Link>
        </section>

        <section aria-labelledby="tenants" className={`${panel} lp-rise p-6`} style={{ animationDelay: '180ms' }}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 id="tenants" className="text-lg font-bold text-lp-ink">ผู้เช่าปัจจุบัน</h2>
            <Link href={`/admin/tenants/new?room=${room.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-lp-orange-strong underline-offset-4 hover:underline">
              <Plus size={14} />
              เพิ่มผู้เช่า
            </Link>
          </div>

          {tenants.length > 0 ? (
            <ul className="space-y-3">
              {tenants.map(t => {
                const profile = Array.isArray(t.profiles) ? t.profiles[0] : t.profiles
                const initials = profile?.full_name ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'
                return (
                  <li key={t.id}>
                    <Link href={`/admin/tenants/${t.id}`} className="flex items-center gap-3 rounded-2xl bg-lp-bg p-4 transition-colors hover:bg-lp-peach/60">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lp-peach text-sm font-bold text-lp-orange-strong">{initials}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-lp-ink">{profile?.full_name ?? '—'}</span>
                        <span className="flex items-center gap-1 text-xs"><Phone size={11} aria-hidden /> {profile?.phone ?? 'ไม่มีเบอร์โทร'}</span>
                        <span className="block text-xs">เข้าพัก {thaiDate(t.move_in_date)}</span>
                      </span>
                      <ChevronRight size={16} aria-hidden className="shrink-0" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-lp-line p-8 text-center">
              <UserRound size={24} aria-hidden className="mx-auto mb-2 text-lp-orange" />
              <p className="text-sm">ยังไม่มีผู้เช่าในห้องนี้</p>
              <Link href={`/admin/tenants/new?room=${room.id}`} className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline underline-offset-4">
                มอบหมายผู้เช่า
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function Meter({ icon: Icon, label, units, tone }: { icon: typeof Zap; label: string; units?: number; tone: string }) {
  return (
    <div className={`rounded-2xl p-4 ${units != null ? tone : 'bg-lp-bg'}`}>
      <p className="flex items-center gap-1.5 text-sm"><Icon size={15} aria-hidden /> {label}</p>
      <p className="mt-1 text-lg font-bold">{units != null ? `${units.toLocaleString('th-TH')} หน่วย` : 'ยังไม่จด'}</p>
    </div>
  )
}
