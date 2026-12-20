import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MaintenanceDetailView, { type RequestDetail } from './MaintenanceDetailView'

export default async function MaintenanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: raw } = await supabase
    .from('maintenance_requests')
    .select('*, rooms(id, room_number, floor)')
    .eq('id', id)
    .single()
  const request = raw as unknown as RequestDetail | null

  if (!request) notFound()

  return <MaintenanceDetailView request={request} />
}
