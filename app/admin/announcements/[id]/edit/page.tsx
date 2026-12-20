import { notFound } from 'next/navigation'
import { Page, PageHeader } from '@/components/admin/PageParts'
import { createClient } from '@/lib/supabase/server'
import type { Announcement } from '@/lib/types/database'
import AnnouncementForm from '../../AnnouncementForm'

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: raw } = await supabase.from('announcements').select('*').eq('id', id).single()
  const announcement = raw as unknown as Announcement | null

  if (!announcement) notFound()

  return (
    <Page width="max-w-5xl">
      <PageHeader title="แก้ไขประกาศ" back={{ href: '/admin/announcements', label: 'กลับไปหน้าประกาศ' }} />
      <AnnouncementForm announcement={announcement} />
    </Page>
  )
}
