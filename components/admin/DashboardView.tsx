import Link from 'next/link'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  ChevronRight,
  FileText,
  Gauge,
  Plus,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import Building, { type RoomTile } from '@/components/admin/Building'

export type DashboardData = {
  thaiDate: string
  monthLabel: string
  rooms: RoomTile[]
  occupiedRooms: number
  occupancyRate: number
  tenantCount: number
  revenueThisMonth: number
  revenueByMonth: { label: string; total: number }[]
  unpaidCount: number
  unpaidTotal: number
  overdueCount: number
  overdueTotal: number
  maintenanceCount: number
  highPriorityCount: number
  openMaintenance: { id: string; title: string; priority: string; room: string }[]
  missingMeterCount: number
  cycle: { rooms: number; metered: number; billed: number; paid: number }
  usageByMonth: { label: string; electric: number; water: number }[]
  recentPayments: { id: string; amount: number; date: string; room: string }[]
  announcements: { id: string; title: string; date: string; pinned: boolean }[]
}

const baht = (n: number) => `฿${n.toLocaleString('th-TH')}`
const priorityLabel: Record<string, string> = { low: 'ทั่วไป', medium: 'ปานกลาง', high: 'เร่งด่วน' }
const panel = 'rounded-3xl border border-lp-line bg-white shadow-lp'

export default function DashboardView({ data }: { data: DashboardData }) {
  const vacant = data.rooms.length - data.occupiedRooms
  const maxRevenue = Math.max(1, ...data.revenueByMonth.map(m => m.total))
  const nothingToDo = data.missingMeterCount === 0 && data.overdueCount === 0 && data.openMaintenance.length === 0

  // ปุ่มเด่นคืองานถัดไปของเดือน: ยังจดมิเตอร์ไม่ครบ → จดก่อน, ครบแล้ว → ออกบิล
  const meterFirst = data.missingMeterCount > 0
  const actions = [
    { href: '/admin/meters/upload', icon: Camera, label: 'อัปโหลดมิเตอร์ (OCR)', primary: meterFirst },
    { href: '/admin/bills', icon: FileText, label: 'ออกบิลประจำเดือน', primary: !meterFirst },
    { href: '/admin/rooms/new', icon: Plus, label: 'เพิ่มห้องพัก', primary: false },
  ]

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-7xl p-5 sm:p-8`}>
      <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">ภาพรวมหอพัก</h1>
          <p className="mt-1 text-sm">{data.thaiDate}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {actions.map(a => (
            <Link
              key={a.href}
              href={a.href}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${
                a.primary
                  ? 'border-lp-orange-strong bg-lp-orange-strong text-white hover:bg-[#8f4009]'
                  : 'border-lp-line bg-white text-lp-ink hover:border-lp-orange hover:bg-lp-peach/40'
              }`}
            >
              <a.icon size={16} aria-hidden />
              {a.label}
            </Link>
          ))}
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {/* ผังห้อง: วาดเป็นตัวตึก ชั้นบนอยู่บน */}
        <section aria-labelledby="building" className={`${panel} p-4 sm:p-6`}>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="building" className="text-lg font-bold text-lp-ink">ผังห้องพัก รอบ {data.monthLabel}</h2>
            <p className="text-sm">
              {data.rooms.length} ห้อง · มีผู้เช่า {data.occupiedRooms} · ว่าง {vacant}
            </p>
          </div>

          {data.rooms.length === 0 ? (
            <p className="py-12 text-center text-sm">
              ยังไม่มีห้องพัก <Link href="/admin/rooms/new" className="font-semibold text-lp-orange-strong underline underline-offset-4">เพิ่มห้องแรก</Link>
            </p>
          ) : (
            <Building rooms={data.rooms} />
          )}
        </section>

        <section aria-labelledby="todo" className={`${panel} p-4 sm:p-6`}>
          <h2 id="todo" className="mb-4 text-lg font-bold text-lp-ink">สิ่งที่ต้องทำ</h2>
          {nothingToDo ? (
            <p className="py-10 text-center text-sm">ไม่มีงานค้าง ทุกอย่างเรียบร้อย</p>
          ) : (
            <ul className="space-y-2">
              {data.missingMeterCount > 0 && (
                <Task icon={Gauge} tone="bg-lp-peach text-lp-orange-strong" href="/admin/meters/upload" title={`จดมิเตอร์อีก ${data.missingMeterCount} ห้อง`} detail={`รอบเดือน ${data.monthLabel}`} />
              )}
              {data.overdueCount > 0 && (
                <Task icon={AlertTriangle} tone="bg-[#fdecec] text-[#c42b2b]" href="/admin/bills" title={`บิลเกินกำหนด ${data.overdueCount} รายการ`} detail={`รวม ${baht(data.overdueTotal)}`} />
              )}
              {data.openMaintenance.map(m => (
                <Task key={m.id} icon={Wrench} tone="bg-[#e3e9f8] text-[#31508f]" href="/admin/maintenance" title={m.title} detail={`ห้อง ${m.room} · ${priorityLabel[m.priority] ?? m.priority}`} />
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="cycle" className={`${panel} mt-5 p-4 sm:p-6`}>
        <h2 id="cycle" className="mb-4 text-lg font-bold text-lp-ink">รอบบิล {data.monthLabel} ถึงไหนแล้ว</h2>
        <ol className="grid gap-4 sm:grid-cols-3 sm:gap-6">
          <Step href="/admin/meters" label="จดมิเตอร์" done={data.cycle.metered} total={data.cycle.rooms} />
          <Step href="/admin/bills" label="ออกบิล" done={data.cycle.billed} total={data.cycle.rooms} />
          <Step href="/admin/payments" label="รับชำระแล้ว" done={data.cycle.paid} total={data.cycle.rooms} />
        </ol>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="money" className={`${panel} grid gap-6 p-4 sm:p-6 md:grid-cols-[15rem_minmax(0,1fr)]`}>
          <div>
            <h2 id="money" className="text-lg font-bold text-lp-ink">รายรับเดือนนี้</h2>
            <p className="mt-2 text-4xl font-bold text-lp-ink">{baht(data.revenueThisMonth)}</p>
            <p className="mt-1 text-sm">จากยอดชำระที่รับแล้ว</p>
            <ul className="mt-4 divide-y divide-lp-line border-t border-lp-line">
              <Figure href="/admin/bills" label="บิลค้างชำระ" value={`${data.unpaidCount} ใบ`} note={data.unpaidCount > 0 ? baht(data.unpaidTotal) : 'ไม่มีบิลค้าง'} />
              <Figure href="/admin/bills" label="เกินกำหนด" value={`${data.overdueCount} ใบ`} note={data.overdueCount > 0 ? baht(data.overdueTotal) : 'ไม่มี'} alert={data.overdueCount > 0} />
            </ul>
          </div>

          <figure className="flex min-h-56 flex-col">
            <figcaption className="mb-3 text-sm">รายรับย้อนหลัง 5 เดือน</figcaption>
            <ol className="flex flex-1 items-stretch gap-3 sm:gap-5">
              {data.revenueByMonth.map((m, i) => (
                <li key={m.label} className="flex flex-1 flex-col text-center">
                  <div className="flex flex-1 flex-col justify-end border-b border-lp-line">
                    <span className="mb-1 text-xs font-semibold text-lp-ink">{m.total > 0 ? baht(m.total) : '—'}</span>
                    <div
                      aria-hidden
                      className={`mx-auto w-full max-w-14 rounded-t-lg ${i === data.revenueByMonth.length - 1 ? 'bg-lp-orange-strong' : 'bg-lp-orange/35'}`}
                      style={{ height: `${(m.total / maxRevenue) * 75}%` }}
                    />
                  </div>
                  <span className="mt-2 text-xs">{m.label}</span>
                </li>
              ))}
            </ol>
          </figure>
        </section>

        <section aria-labelledby="ops" className={`${panel} p-4 sm:p-6`}>
          <h2 id="ops" className="mb-2 text-lg font-bold text-lp-ink">สถานะหอพัก</h2>
          <ul className="divide-y divide-lp-line">
            <Figure href="/admin/rooms" label="อัตราการเข้าพัก" value={`${data.occupancyRate}%`} note={`${data.occupiedRooms} จาก ${data.rooms.length} ห้อง`} />
            <Figure href="/admin/tenants" label="ผู้เช่าทั้งหมด" value={`${data.tenantCount} คน`} note="ที่พักอยู่ตอนนี้" />
            <Figure href="/admin/maintenance" label="แจ้งซ่อมรอดำเนินการ" value={`${data.maintenanceCount} รายการ`} note={data.highPriorityCount ? `เร่งด่วน ${data.highPriorityCount}` : 'ไม่มีเรื่องเร่งด่วน'} alert={data.highPriorityCount > 0} />
            <Figure href="/admin/meters" label="มิเตอร์ค้างบันทึก" value={`${data.missingMeterCount} ห้อง`} note="ของเดือนนี้" />
          </ul>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <section aria-labelledby="usage" className={`${panel} p-4 sm:p-6 lg:col-span-2 xl:col-span-1`}>
          <h2 id="usage" className="mb-4 text-lg font-bold text-lp-ink">การใช้น้ำและไฟทั้งหอ</h2>
          <Usage label="ไฟฟ้า" color="bg-[#d99a0b]" months={data.usageByMonth.map(m => ({ label: m.label, value: m.electric }))} />
          <Usage label="น้ำประปา" color="bg-[#3b6fb5]" months={data.usageByMonth.map(m => ({ label: m.label, value: m.water }))} />
        </section>

        <section aria-labelledby="payments" className={`${panel} p-4 sm:p-6`}>
          <ListHeading id="payments" title="รับชำระล่าสุด" href="/admin/payments" />
          {data.recentPayments.length === 0 ? (
            <p className="py-8 text-center text-sm">ยังไม่มีรายการชำระเงิน</p>
          ) : (
            <ul className="divide-y divide-lp-line">
              {data.recentPayments.map(p => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span>
                    <span className="block text-sm font-semibold text-lp-ink">ห้อง {p.room}</span>
                    <span className="block text-xs">{p.date}</span>
                  </span>
                  <span className="font-bold text-[#1f6b47]">+{baht(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="news" className={`${panel} p-4 sm:p-6`}>
          <ListHeading id="news" title="ประกาศล่าสุด" href="/admin/announcements" />
          {data.announcements.length === 0 ? (
            <p className="py-8 text-center text-sm">ยังไม่มีประกาศ</p>
          ) : (
            <ul className="divide-y divide-lp-line">
              {data.announcements.map(a => (
                <li key={a.id} className="py-2.5">
                  <p className="line-clamp-2 text-sm font-semibold text-lp-ink">{a.title}</p>
                  <p className="text-xs">{a.pinned ? 'ปักหมุด · ' : ''}{a.date}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

function Task({ icon: Icon, tone, href, title, detail }: { icon: LucideIcon; tone: string; href: string; title: string; detail: string }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-3 rounded-2xl border border-lp-line p-3 transition-colors hover:border-lp-orange hover:bg-lp-peach/30">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${tone}`}>
          <Icon size={18} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-lp-ink">{title}</span>
          <span className="block truncate text-xs">{detail}</span>
        </span>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-lp-orange-strong transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  )
}

function Figure({ href, label, value, note, alert }: { href: string; label: string; value: string; note: string; alert?: boolean }) {
  return (
    <li>
      <Link href={href} className="group flex min-h-14 items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-lp-ink group-hover:text-lp-orange-strong">{label}</span>
          <span className={`block text-xs ${alert ? 'font-semibold text-[#c42b2b]' : ''}`}>{note}</span>
        </span>
        <span className={`text-lg font-bold ${alert ? 'text-[#c42b2b]' : 'text-lp-ink'}`}>{value}</span>
        <ChevronRight size={16} aria-hidden className="shrink-0 text-lp-body" />
      </Link>
    </li>
  )
}

function Step({ href, label, done, total }: { href: string; label: string; done: number; total: number }) {
  const complete = total > 0 && done >= total
  return (
    <li>
      <Link href={href} className="group block">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-lp-ink group-hover:text-lp-orange-strong">{label}</span>
          <span className="text-sm"><b className="text-lg text-lp-ink">{done}</b> / {total} ห้อง</span>
        </span>
        <span aria-hidden className="mt-2 block h-2.5 overflow-hidden rounded-full bg-lp-line">
          <span className={`block h-full rounded-full ${complete ? 'bg-[#2f8a5b]' : 'bg-lp-orange'}`} style={{ width: `${total ? Math.min(100, (done / total) * 100) : 0}%` }} />
        </span>
      </Link>
    </li>
  )
}

function Usage({ label, color, months }: { label: string; color: string; months: { label: string; value: number }[] }) {
  const max = Math.max(1, ...months.map(m => m.value))
  return (
    <figure className="mb-4 last:mb-0">
      <figcaption className="mb-1 flex items-center gap-2 text-sm font-semibold text-lp-ink">
        <span aria-hidden className={`size-2.5 rounded-full ${color}`} />
        {label} <span className="font-normal text-lp-body">(หน่วย)</span>
      </figcaption>
      <ol className="flex h-24 items-stretch gap-2">
        {months.map(m => (
          <li key={m.label} className="flex flex-1 flex-col text-center">
            <span className="flex flex-1 flex-col justify-end border-b border-lp-line">
              <span className="text-xs text-lp-ink">{m.value > 0 ? m.value.toLocaleString('th-TH') : '—'}</span>
              <span aria-hidden className={`mx-auto w-full max-w-8 rounded-t ${color}`} style={{ height: `${(m.value / max) * 65}%` }} />
            </span>
            <span className="mt-1 text-[11px]">{m.label}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

function ListHeading({ id, title, href }: { id: string; title: string; href: string }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h2 id={id} className="text-lg font-bold text-lp-ink">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-lp-orange-strong underline underline-offset-4">ดูทั้งหมด</Link>
    </div>
  )
}
