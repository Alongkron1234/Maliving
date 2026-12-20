import { Page, PageHeader } from '@/components/admin/PageParts'
import AnnouncementForm from '../AnnouncementForm'

export default function NewAnnouncementPage() {
  return (
    <Page width="max-w-5xl">
      <PageHeader title="สร้างประกาศ" subtitle="ผู้เช่าทุกคนจะเห็นประกาศนี้" back={{ href: '/admin/announcements', label: 'กลับไปหน้าประกาศ' }} />
      <AnnouncementForm />
    </Page>
  )
}
