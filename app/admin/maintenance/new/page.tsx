import { createClient } from '@/lib/supabase/server'
import { Page, PageHeader } from '@/components/admin/PageParts'
import MaintenanceNewForm from './MaintenanceNewForm'

type RoomOption = { id: string; room_number: string; floor: number | null }

export default async function NewMaintenanceRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>
}) {
  const { room: roomParam } = await searchParams
  const supabase = await createClient()

  const { data: rawRooms } = await supabase
    .from('rooms')
    .select('id, room_number, floor')
    .order('room_number')
  const rooms: RoomOption[] = (rawRooms as unknown as RoomOption[]) ?? []

  return (
    <Page width="max-w-3xl">
      <PageHeader title="แจ้งซ่อมใหม่" subtitle="บันทึกปัญหาของห้องพัก" back={{ href: '/admin/maintenance', label: 'กลับไปหน้าแจ้งซ่อม' }} />
      <MaintenanceNewForm rooms={rooms} initialRoomId={roomParam} />
    </Page>
  )
}
