import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ChevronRight, Home, Pencil, Mail, MessageCircle, Phone, Calendar } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import { RoomWindow, roofTiles } from '@/components/admin/Building'
import { stayedFor } from '@/lib/stayed'
import type { Bill, TenantStatus } from '@/lib/types/database'
import { billStatusConfig, getEffectiveBillStatus } from '@/lib/bills'
import RemoveTenantButton from './RemoveTenantButton'

type TenantDetail = {
  id: string
  move_in_date: string
  move_out_date: string | null
  status: TenantStatus
  profiles: { id: string; full_name: string; phone: string | null; line_connected_at: string | null } | null
  rooms: { id: string; room_number: string; floor: number | null } | null
}

const monthNames = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']

export default async function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rawTenant } = await supabase
    .from('tenants')
    .select('*, profiles(*), rooms(*)')
    .eq('id', id)
    .single()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tenant: TenantDetail | null = rawTenant as any

  if (!tenant) notFound()

  // Email lives on auth.users, not profiles — fetch via the admin API (server-only)
  let email: string | null = null
  if (tenant.profiles) {
    const { data: authUser } = await createAdminClient().auth.admin.getUserById(tenant.profiles.id)
    email = authUser.user?.email ?? null
  }

  const { data: rawBills } = await supabase
    .from('bills')
    .select('*')
    .eq('tenant_id', id)
    .order('billing_year', { ascending: false })
    .order('billing_month', { ascending: false })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bills: Bill[] = (rawBills as any) ?? []

  const profile = tenant.profiles
  const room = tenant.rooms
  const thaiDate = (iso: string) => new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
  const moveIn = thaiDate(tenant.move_in_date)

  const isActive = tenant.status === 'active'

  const withStatus = bills.map(bill => ({ ...bill, effective: getEffectiveBillStatus(bill) }))
  const sum = (list: typeof withStatus) => list.reduce((total, b) => total + b.total_amount, 0)
  const paid = sum(withStatus.filter(b => b.effective === 'paid'))
  const owing = sum(withStatus.filter(b => b.effective !== 'paid'))
  const chart = withStatus.slice(0, 6).reverse()
  const maxBill = Math.max(1, ...chart.map(b => b.total_amount))
  const monthLabel = (b: Bill) => `${monthNames[b.billing_month - 1]} ${b.billing_year + 543}`
  const chip = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold'

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-5xl p-5 sm:p-8`}>
      <Link href="/admin/tenants" className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong">
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้าผู้เช่า
      </Link>

      <section className={`${panel} lp-rise group grid overflow-hidden md:grid-cols-[18rem_minmax(0,1fr)]`}>
        {/* หน้าต่างห้องของผู้เช่า — ย้ายออกแล้วไฟจะดับ */}
        <div aria-hidden className="flex flex-col bg-[#f8ddb8]">
          <div className={`h-3 ${roofTiles}`} />
          <div className="flex flex-1 flex-col items-center justify-end gap-3 pt-6">
            {room && <span className="rounded-md bg-lp-ink px-3 py-0.5 text-lg font-bold text-white">ห้อง {room.room_number}</span>}
            <RoomWindow people={isActive ? 1 : 0} shirt={Number(room?.room_number) || 0} className="h-40 w-32" />
          </div>
          <div className="mt-3 h-2.5 bg-[#d9661f]" />
        </div>

        <div className="flex flex-col gap-5 p-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-lp-ink">{profile?.full_name ?? '—'}</h1>
              <span className={`${chip} ${isActive ? 'bg-[#dcefe3] text-[#1f6b47]' : 'bg-lp-bg'}`}>
                {isActive ? 'พักอยู่' : 'ย้ายออกแล้ว'}
              </span>
              <span className={`${chip} ${profile?.line_connected_at ? 'bg-[#dcefe3] text-[#1f6b47]' : 'bg-lp-bg'}`}>
                <MessageCircle size={12} aria-hidden /> {profile?.line_connected_at ? 'เชื่อม Line แล้ว' : 'ยังไม่เชื่อม Line'}
              </span>
            </div>
            <p className="mt-1 text-sm">
              {isActive ? stayedFor(tenant.move_in_date) : tenant.move_out_date ? `ย้ายออกเมื่อ ${thaiDate(tenant.move_out_date)}` : 'ไม่ได้พักแล้ว'}
            </p>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <InfoField icon={Phone} label="เบอร์โทรศัพท์" value={profile?.phone ?? 'ไม่มีเบอร์โทร'} href={profile?.phone ? `tel:${profile.phone}` : undefined} />
            <InfoField icon={Mail} label="อีเมล" value={email ?? '—'} href={email ? `mailto:${email}` : undefined} />
            <InfoField icon={Calendar} label="วันที่เข้าพัก" value={moveIn} />
            <InfoField icon={Home} label="ห้องพัก" value={room ? `ห้อง ${room.room_number}${room.floor != null ? ` · ชั้น ${room.floor}` : ''}` : '—'} href={room ? `/admin/rooms/${room.id}` : undefined} />
          </dl>

          <div className="mt-auto flex flex-wrap items-start gap-2.5 border-t border-lp-line pt-4">
            <Link href={`/admin/tenants/${tenant.id}/edit`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]">
              <Pencil size={15} />
              แก้ไข
            </Link>
            {profile && room && isActive && (
              <RemoveTenantButton tenantId={tenant.id} profileId={profile.id} roomId={room.id} tenantName={profile.full_name} />
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="bills" className={`${panel} lp-rise mt-5 p-6`} style={{ animationDelay: '90ms' }}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="bills" className="text-lg font-bold text-lp-ink">ประวัติบิล</h2>
            <p className="text-sm">ทั้งหมด {bills.length} รายการ</p>
          </div>
          {bills.length > 0 && (
            <dl className="flex gap-3">
              <div className="rounded-2xl bg-[#dcefe3] px-4 py-2 text-[#1f6b47]">
                <dt className="text-xs">ชำระแล้วรวม</dt>
                <dd className="text-xl font-bold">฿{paid.toLocaleString('th-TH')}</dd>
              </div>
              <div className={`rounded-2xl px-4 py-2 ${owing > 0 ? 'bg-[#fdecec] text-[#b02222]' : 'bg-lp-bg'}`}>
                <dt className="text-xs">ค้างชำระ</dt>
                <dd className="text-xl font-bold">฿{owing.toLocaleString('th-TH')}</dd>
              </div>
            </dl>
          )}
        </div>

        {bills.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-lp-line p-8 text-center text-sm">ยังไม่มีการออกบิลให้ผู้เช่าคนนี้</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <figure className="flex min-h-48 flex-col">
              <figcaption className="mb-2 text-sm">ยอดบิล {chart.length} รอบล่าสุด</figcaption>
              <ol aria-hidden className="flex flex-1 items-stretch gap-2">
                {chart.map(b => (
                  <li key={b.id} className="flex flex-1 flex-col text-center">
                    <span className="flex flex-1 flex-col justify-end border-b border-lp-line">
                      <span
                        className={`mx-auto w-full max-w-10 rounded-t-lg ${b.effective === 'paid' ? 'bg-lp-orange' : 'bg-[#c42b2b]'}`}
                        style={{ height: `${(b.total_amount / maxBill) * 100}%` }}
                      />
                    </span>
                    <span className="mt-1.5 text-xs">{monthNames[b.billing_month - 1]}</span>
                  </li>
                ))}
              </ol>
            </figure>

            <ul className="divide-y divide-lp-line">
              {withStatus.map(bill => {
                const { label, className } = billStatusConfig[bill.effective]
                return (
                  <li key={bill.id}>
                    <Link href={`/admin/bills/${bill.id}`} className="group/bill -mx-2 flex items-center justify-between gap-3 rounded-2xl px-2 py-3 transition-colors hover:bg-lp-peach/40">
                      <span>
                        <span className="block text-sm font-semibold text-lp-ink">{monthLabel(bill)}</span>
                        <span className="block text-xs">ค่าเช่า ฿{bill.rent_amount.toLocaleString('th-TH')} + ค่าไฟ + ค่าน้ำ</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2.5">
                        <span className="text-sm font-bold text-lp-ink">฿{bill.total_amount.toLocaleString('th-TH')}</span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{label}</span>
                        <ChevronRight size={15} aria-hidden className="transition-transform group-hover/bill:translate-x-1" />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}

const panel = 'rounded-3xl border border-lp-line bg-white shadow-lp'

function InfoField({ icon: Icon, label, value, href }: { icon: React.ComponentType<{ size?: number; className?: string }>; label: string; value: string; href?: string }) {
  const body = (
    <>
      <Icon size={16} className="shrink-0 text-lp-orange-strong" />
      <span className="min-w-0">
        <span className="block text-xs">{label}</span>
        <span className="block truncate text-sm font-semibold text-lp-ink">{value}</span>
      </span>
    </>
  )
  const box = 'flex items-center gap-3 rounded-2xl bg-lp-bg p-3'
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>{href ? <Link href={href} className={`${box} transition-colors hover:bg-lp-peach/60`}>{body}</Link> : <span className={box}>{body}</span>}</dd>
    </div>
  )
}
