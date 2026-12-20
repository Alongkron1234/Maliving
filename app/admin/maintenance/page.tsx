import { createClient } from '@/lib/supabase/server'
import MaintenanceView, { type RequestRow } from './MaintenanceView'

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const supabase = await createClient()

  // ดึงทั้งหมดครั้งเดียว ตัวเลขบนแท็บจึงนับจากทุกรายการเสมอ
  const { data: raw } = await supabase
    .from('maintenance_requests')
    .select('id, title, description, status, priority, created_at, rooms(room_number, floor)')
    .order('created_at', { ascending: false })

  return <MaintenanceView requests={(raw as unknown as RequestRow[]) ?? []} status={status} />
}
