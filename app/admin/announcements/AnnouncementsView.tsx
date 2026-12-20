import Link from 'next/link'
import { Megaphone, Plus } from 'lucide-react'
import { Page, PageHeader, primaryLink } from '@/components/admin/PageParts'
import type { Announcement } from '@/lib/types/database'
import AnnouncementRow from './AnnouncementRow'

export default function AnnouncementsView({ announcements }: { announcements: Announcement[] }) {
  const pinned = announcements.filter(a => a.is_pinned)
  const others = announcements.filter(a => !a.is_pinned)
  const grid = (list: Announcement[], columns = 'md:grid-cols-2') => (
    <div className={`grid items-start gap-4 ${columns}`}>
      {list.map(a => (
        <AnnouncementRow
          key={a.id}
          id={a.id}
          title={a.title}
          body={a.body}
          isPinned={a.is_pinned}
          createdAt={new Date(a.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
        />
      ))}
    </div>
  )

  return (
    <Page>
      <PageHeader title="ประกาศ" subtitle={`โพสต์ข่าวสารให้ผู้เช่าทุกคนเห็น · ${announcements.length} ประกาศ`}>
        <Link href="/admin/announcements/new" className={primaryLink}>
          <Plus size={16} aria-hidden /> สร้างประกาศ
        </Link>
      </PageHeader>

      {announcements.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-lp-line bg-white p-14 text-center">
          <span aria-hidden className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-lp-peach text-lp-orange-strong">
            <Megaphone size={28} />
          </span>
          <p className="font-bold text-lp-ink">ยังไม่มีประกาศ</p>
          <Link href="/admin/announcements/new" className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline">สร้างประกาศแรก</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {pinned.length > 0 && (
            <section aria-label="ประกาศปักหมุด" className="lp-rise rounded-3xl bg-[#fff1e3] p-4 pt-6">
              {grid(pinned, pinned.length === 1 ? '' : 'md:grid-cols-2')}
            </section>
          )}
          {others.length > 0 && <section aria-label="ประกาศทั้งหมด" className="lp-rise">{grid(others)}</section>}
        </div>
      )}
    </Page>
  )
}
