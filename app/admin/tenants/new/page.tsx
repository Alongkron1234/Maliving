import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import TenantNewForm from './TenantNewForm'
import { notoSansThai } from '@/components/landing/font'

type RoomOption = { id: string; room_number: string; floor: number | null }

export default async function NewTenantPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>
}) {
  const { room } = await searchParams
  const supabase = await createClient()

  const { data: rawRooms } = await supabase
    .from('rooms')
    .select('id, room_number, floor')
    .eq('status', 'available')
    .order('room_number')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rooms: RoomOption[] = (rawRooms as any) ?? []

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-4xl p-5 sm:p-8`}>
      <Link
        href="/admin/tenants"
        className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong"
      >
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้าผู้เช่า
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-lp-ink">เพิ่มผู้เช่าใหม่</h1>
        <p className="mt-1 text-sm">
          ลงทะเบียนผู้เช่าใหม่และมอบหมายห้องพักที่ว่าง
        </p>
      </div>

      <TenantNewForm rooms={rooms} defaultRoomId={room} />
    </div>
  )
}