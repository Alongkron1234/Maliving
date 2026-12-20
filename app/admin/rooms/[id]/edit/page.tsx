import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import RoomEditForm from './RoomEditForm'
import { notoSansThai } from '@/components/landing/font'
import type { Room } from '@/lib/types/database'

export default async function EditRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rawRoom } = await supabase.from('rooms').select('*').eq('id', id).single()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const room: Room | null = rawRoom as any

  if (!room) notFound()

  const { count } = await supabase
    .from('tenants')
    .select('*', { count: 'exact', head: true })
    .eq('room_id', id)
    .eq('status', 'active')

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-4xl p-5 sm:p-8`}>
      <Link
        href={`/admin/rooms/${room.id}`}
        className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong"
      >
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้าห้อง {room.room_number}
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-lp-ink">แก้ไขห้อง {room.room_number}</h1>
        <p className="mt-1 text-sm">แก้ไขรายละเอียดของห้องนี้</p>
      </div>

      <RoomEditForm room={room} tenantCount={count ?? 0} />
    </div>
  )
}