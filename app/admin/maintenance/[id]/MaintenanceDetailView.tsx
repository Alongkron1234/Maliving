import Link from 'next/link'
import { Home } from 'lucide-react'
import { Page, PageHeader } from '@/components/admin/PageParts'
import { panelClass } from '@/components/admin/FormParts'
import { PRIORITY, STATUS } from '@/lib/maintenance'
import type { MaintenancePriority, MaintenanceStatus } from '@/lib/types/database'
import DeleteMaintenanceButton from './DeleteMaintenanceButton'
import UpdateMaintenanceForm from './UpdateMaintenanceForm'

export type RequestDetail = {
  id: string
  title: string
  description: string | null
  status: MaintenanceStatus
  priority: MaintenancePriority
  image_url: string | null
  created_at: string
  rooms: { id: string; room_number: string; floor: number | null } | null
}

export default function MaintenanceDetailView({ request }: { request: RequestDetail }) {
  const room = request.rooms
  const createdAt = new Date(request.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
  const where = room ? `ห้อง ${room.room_number}${room.floor != null ? ` · ชั้น ${room.floor}` : ''}` : 'ไม่ระบุห้อง'

  return (
    <Page width="max-w-3xl">
      <PageHeader title={request.title} subtitle={`${where} · แจ้งเมื่อ ${createdAt}`} back={{ href: '/admin/maintenance', label: 'กลับไปหน้าแจ้งซ่อม' }}>
        <div className="flex flex-wrap gap-2">
          {room && (
            <Link href={`/admin/rooms/${room.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-lp-line bg-white px-5 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange">
              <Home size={15} aria-hidden /> ห้อง {room.room_number}
            </Link>
          )}
          <DeleteMaintenanceButton requestId={request.id} />
        </div>
      </PageHeader>

      <div className="space-y-5">
        <section className={`${panelClass} lp-rise`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-bold text-lp-ink">รายละเอียด</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS[request.status].badge}`}>{STATUS[request.status].label}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${PRIORITY[request.priority].badge}`}>{PRIORITY[request.priority].label}</span>
          </div>
          <p className="whitespace-pre-wrap text-sm text-lp-ink">{request.description || <span className="text-lp-body">ไม่มีรายละเอียดเพิ่มเติม</span>}</p>
          {request.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={request.image_url} alt="รูปปัญหาที่แจ้งซ่อม" className="mt-5 max-h-80 rounded-2xl border border-lp-line object-cover" />
          )}
        </section>

        <UpdateMaintenanceForm requestId={request.id} initialStatus={request.status} initialPriority={request.priority} />
      </div>
    </Page>
  )
}
