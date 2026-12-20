import { createClient } from '@/lib/supabase/server'
import type { Announcement } from '@/lib/types/database'
import AnnouncementsView from './AnnouncementsView'

export default async function AnnouncementsPage() {
  const supabase = await createClient()

  const { data: raw } = await supabase
    .from('announcements')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  return <AnnouncementsView announcements={(raw as unknown as Announcement[]) ?? []} />
}
