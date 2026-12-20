import Link from 'next/link'
import { Plus, Wrench } from 'lucide-react'
import { Page, PageHeader, chip, primaryLink } from '@/components/admin/PageParts'
import { PRIORITY, STATUS, STATUS_ORDER } from '@/lib/maintenance'
import type { MaintenancePriority, MaintenanceStatus } from '@/lib/types/database'

export type RequestRow = {
  id: string
  title: string
  description: string | null
  status: MaintenanceStatus
  priority: MaintenancePriority
  created_at: string
  rooms: { room_number: string; floor: number | null } | null
}

function Card({ request, showStatus }: { request: RequestRow; showStatus?: boolean }) {
  const createdAt = new Date(request.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
  const urgent = request.priority === 'high' && (request.status === 'open' || request.status === 'in_progress')
  return (
    <Link
      href={`/admin/maintenance/${request.id}`}
      className={`flex gap-3 rounded-2xl border bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-lp ${urgent ? 'border-[#f0a8a8]' : 'border-lp-line'}`}
    >
      <span className="grid h-14 w-11 shrink-0 place-items-center rounded-t-2xl rounded-b-md bg-lp-peach text-center leading-none text-lp-orange-strong">
        <span>
          <span className="block text-[10px] font-semibold">ห้อง</span>
          <span className="block text-lg font-bold">{request.rooms?.room_number ?? '—'}</span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-bold leading-snug text-lp-ink">{request.title}</span>
        {request.description && <span className="mt-0.5 line-clamp-2 text-xs">{request.description}</span>}
        <span className="mt-2 flex flex-wrap items-center gap-1.5">
          {showStatus && <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS[request.status].badge}`}>{STATUS[request.status].label}</span>}
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${PRIORITY[request.priority].badge}`}>{PRIORITY[request.priority].label}</span>
          <span className="text-[11px]">{createdAt}</span>
        </span>
      </span>
    </Link>
  )
}

export default function MaintenanceView({ requests, status }: { requests: RequestRow[]; status?: string }) {
  const count = (s: MaintenanceStatus) => requests.filter(r => r.status === s).length
  const selected = STATUS_ORDER.find(s => s === status)
  const waiting = count('open') + count('in_progress')
  const urgent = requests.filter(r => r.priority === 'high' && (r.status === 'open' || r.status === 'in_progress')).length

  return (
    <Page width="max-w-7xl">
      <PageHeader
        title="แจ้งซ่อม"
        subtitle={waiting ? `งานค้าง ${waiting} รายการ${urgent ? ` · เร่งด่วน ${urgent}` : ''}` : 'ไม่มีงานซ่อมค้าง'}
      >
        <Link href="/admin/maintenance/new" className={primaryLink}>
          <Plus size={16} aria-hidden /> แจ้งซ่อมใหม่
        </Link>
      </PageHeader>

      <nav aria-label="กรองตามสถานะ" className="mb-5 flex flex-wrap gap-2">
        <Link href="/admin/maintenance" aria-current={!selected ? 'page' : undefined} className={chip(!selected)}>ทั้งหมด {requests.length}</Link>
        {STATUS_ORDER.map(s => (
          <Link key={s} href={`/admin/maintenance?status=${s}`} aria-current={selected === s ? 'page' : undefined} className={chip(selected === s)}>
            <span aria-hidden className={`size-2 rounded-full ${STATUS[s].dot}`} />
            {STATUS[s].label} {count(s)}
          </Link>
        ))}
      </nav>

      {requests.length === 0 || (selected && count(selected) === 0) ? (
        <div className="rounded-3xl border border-dashed border-lp-line bg-white p-14 text-center">
          <span aria-hidden className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-lp-peach text-lp-orange-strong">
            <Wrench size={28} />
          </span>
          <p className="font-bold text-lp-ink">{selected ? `ไม่มีรายการสถานะ${STATUS[selected].label}` : 'ยังไม่มีรายการแจ้งซ่อม'}</p>
          <Link href="/admin/maintenance/new" className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline">เพิ่มรายการแจ้งซ่อม</Link>
        </div>
      ) : selected ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.filter(r => r.status === selected).map(r => <Card key={r.id} request={r} />)}
        </div>
      ) : (
        // กระดานงาน: หนึ่งคอลัมน์ต่อหนึ่งสถานะ
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STATUS_ORDER.map(s => (
            <section key={s} aria-label={STATUS[s].label} className={`lp-rise rounded-3xl p-3 ${STATUS[s].column}`}>
              <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-bold text-lp-ink">
                <span aria-hidden className={`size-2.5 rounded-full ${STATUS[s].dot}`} />
                {STATUS[s].label}
                <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-xs">{count(s)}</span>
              </h2>
              <div className="space-y-3">
                {requests.filter(r => r.status === s).map(r => <Card key={r.id} request={r} />)}
                {count(s) === 0 && <p className="rounded-2xl border border-dashed border-lp-line py-6 text-center text-xs">ไม่มีรายการ</p>}
              </div>
            </section>
          ))}
        </div>
      )}
    </Page>
  )
}
