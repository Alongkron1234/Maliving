'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Pin, PinOff, Pencil, Trash2 } from 'lucide-react'

export default function AnnouncementRow({
  id,
  title,
  body,
  isPinned,
  createdAt,
}: {
  id: string
  title: string
  body: string
  isPinned: boolean
  createdAt: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function togglePin() {
    setLoading(true)
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('announcements')
      .update({ is_pinned: !isPinned, updated_at: new Date().toISOString() })
      .eq('id', id)
    setLoading(false)
    if (error) window.alert(`ปักหมุดไม่สำเร็จ: ${error.message}`)
    router.refresh()
  }

  async function handleDelete() {
    if (!window.confirm('ลบประกาศนี้? ไม่สามารถกู้คืนได้')) return
    setLoading(true)
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('announcements').delete().eq('id', id)
    if (error) {
      window.alert(`ลบไม่สำเร็จ: ${error.message}`)
      setLoading(false)
      return
    }
    router.refresh()
  }

  const iconButton = 'grid size-10 cursor-pointer place-items-center rounded-full border bg-white transition-colors disabled:opacity-50'

  return (
    <article className={`relative flex flex-col rounded-2xl border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lp ${isPinned ? 'border-[#ffcfa8]' : 'border-lp-line'}`}>
      {isPinned && (
        <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-lp-orange-strong px-3 py-1 text-xs font-semibold text-white">
          <Pin size={11} aria-hidden /> ปักหมุด
        </span>
      )}
      <h2 className="break-words text-lg font-bold text-lp-ink">{title}</h2>
      <p className="mt-1 line-clamp-4 whitespace-pre-wrap break-words text-sm">{body}</p>
      <div className="mt-4 flex items-center gap-2 border-t border-lp-line pt-3">
        <p className="mr-auto text-xs">{createdAt}</p>
        <button
          onClick={togglePin}
          disabled={loading}
          aria-label={isPinned ? 'ยกเลิกปักหมุด' : 'ปักหมุดไว้บนสุด'}
          title={isPinned ? 'ยกเลิกปักหมุด' : 'ปักหมุดไว้บนสุด'}
          className={`${iconButton} border-lp-line text-lp-body hover:border-lp-orange hover:text-lp-orange-strong`}
        >
          {isPinned ? <PinOff size={15} /> : <Pin size={15} />}
        </button>
        <Link
          href={`/admin/announcements/${id}/edit`}
          aria-label="แก้ไขประกาศ"
          title="แก้ไข"
          className={`${iconButton} border-lp-line text-lp-body hover:border-lp-orange hover:text-lp-orange-strong`}
        >
          <Pencil size={15} />
        </Link>
        <button
          onClick={handleDelete}
          disabled={loading}
          aria-label="ลบประกาศ"
          title="ลบ"
          className={`${iconButton} border-[#f0c4c4] text-[#b02222] hover:bg-[#fdecec]`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  )
}
