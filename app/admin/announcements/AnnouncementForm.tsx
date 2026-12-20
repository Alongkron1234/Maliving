'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Megaphone, Pin } from 'lucide-react'
import { Field, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/FormParts'
import { createClient } from '@/lib/supabase/client'
import type { Announcement } from '@/lib/types/database'

// ใช้ทั้งหน้าสร้างและแก้ไข
export default function AnnouncementForm({ announcement }: { announcement?: Announcement }) {
  const router = useRouter()
  const [title, setTitle] = useState(announcement?.title ?? '')
  const [body, setBody] = useState(announcement?.body ?? '')
  const [isPinned, setIsPinned] = useState(announcement?.is_pinned ?? false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const values = { title: title.trim(), body: body.trim(), is_pinned: isPinned }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = (createClient() as any).from('announcements')
    const { error: saveError } = announcement
      ? await table.update({ ...values, updated_at: new Date().toISOString() }).eq('id', announcement.id)
      : await table.insert(values)

    if (saveError) {
      setError(saveError.message)
      setLoading(false)
      return
    }

    router.push('/admin/announcements')
    router.refresh()
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
      <form onSubmit={handleSubmit} className={`${panelClass} lp-rise`}>
        <div className="space-y-5">
          <Field label="หัวข้อ">
            <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="เช่น ปิดปรับปรุงน้ำประปา" className={inputClass} />
          </Field>
          <Field label="เนื้อหา">
            <textarea required rows={6} value={body} onChange={e => setBody(e.target.value)} placeholder="รายละเอียดประกาศ" className={`${inputClass} h-auto resize-none py-3`} />
          </Field>
          <label className="flex w-fit cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={isPinned} onChange={e => setIsPinned(e.target.checked)} className="size-4 accent-[#a84e0c]" />
            <span className="text-sm font-semibold text-lp-ink">ปักหมุดไว้ด้านบน</span>
          </label>
        </div>

        {error && <p role="alert" className={errorClass}>{error}</p>}

        <div className={actionsClass}>
          <Link href="/admin/announcements" className={cancelClass}>ยกเลิก</Link>
          <button type="submit" disabled={loading} className={submitClass}>
            {loading ? 'กำลังบันทึก…' : announcement ? 'บันทึกการแก้ไข' : 'โพสต์ประกาศ'}
          </button>
        </div>
      </form>

      <aside aria-label="ตัวอย่างประกาศ" className="rounded-3xl bg-[#fff1e3] p-5 lg:sticky lg:top-6">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-lp-orange-strong">
          <Megaphone size={16} aria-hidden /> ผู้เช่าจะเห็นประมาณนี้
        </p>
        <div className="rounded-2xl border border-lp-line bg-white p-5 shadow-lp">
          {isPinned && (
            <p className="mb-2 inline-flex items-center gap-1 rounded-full bg-lp-peach px-2.5 py-0.5 text-xs font-semibold text-lp-orange-strong">
              <Pin size={11} aria-hidden /> ปักหมุด
            </p>
          )}
          <p className="break-words text-lg font-bold text-lp-ink">{title || 'หัวข้อประกาศ'}</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{body || 'เนื้อหาจะแสดงตรงนี้'}</p>
        </div>
      </aside>
    </div>
  )
}
