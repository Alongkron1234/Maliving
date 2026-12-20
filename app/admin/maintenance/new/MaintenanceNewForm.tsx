'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Field, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/FormParts'
import { PRIORITY, PRIORITY_ORDER } from '@/lib/maintenance'
import type { MaintenancePriority } from '@/lib/types/database'

type RoomOption = { id: string; room_number: string; floor: number | null }

export default function MaintenanceNewForm({
  rooms,
  initialRoomId,
}: {
  rooms: RoomOption[]
  initialRoomId?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [priority, setPriority] = useState<MaintenancePriority>('medium')

  const startId = (initialRoomId && rooms.some(r => r.id === initialRoomId))
    ? initialRoomId
    : rooms[0]?.id ?? ''

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const room_id = (form.elements.namedItem('room_id') as HTMLSelectElement).value
    const title = (form.elements.namedItem('title') as HTMLInputElement).value.trim()
    const description = (form.elements.namedItem('description') as HTMLTextAreaElement).value.trim()

    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: insertError } = await (supabase as any)
      .from('maintenance_requests')
      .insert({
        room_id,
        title,
        description: description || null,
        priority,
        status: 'open',
      })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push('/admin/maintenance')
    router.refresh()
  }

  if (rooms.length === 0) {
    return <div className={`${panelClass} text-center text-sm`}>ยังไม่มีห้องพัก เพิ่มห้องก่อน</div>
  }

  return (
    <form onSubmit={handleSubmit} className={`${panelClass} lp-rise`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="ห้อง">
          <select name="room_id" defaultValue={startId} className={inputClass}>
            {rooms.map(r => (
              <option key={r.id} value={r.id}>
                ห้อง {r.room_number}{r.floor != null ? ` (ชั้น ${r.floor})` : ''}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-lp-ink">ความเร่งด่วน</legend>
          <div className="flex h-12 gap-2">
            {PRIORITY_ORDER.map(p => (
              <button
                key={p}
                type="button"
                aria-pressed={priority === p}
                onClick={() => setPriority(p)}
                className={`flex-1 cursor-pointer rounded-2xl border text-sm font-semibold transition-colors ${
                  priority === p ? `border-current ${PRIORITY[p].badge}` : 'border-lp-line bg-white text-lp-body hover:border-lp-orange'
                }`}
              >
                {PRIORITY[p].label}
              </button>
            ))}
          </div>
        </fieldset>

        <Field label="หัวข้อปัญหา" wide>
          <input name="title" type="text" required placeholder="เช่น แอร์ไม่เย็น" className={inputClass} />
        </Field>

        <Field label="รายละเอียด (ถ้ามี)" wide>
          <textarea name="description" rows={4} placeholder="รายละเอียดเพิ่มเติม" className={`${inputClass} h-auto resize-none py-3`} />
        </Field>
      </div>

      {error && <p role="alert" className={errorClass}>{error}</p>}

      <div className={actionsClass}>
        <Link href="/admin/maintenance" className={cancelClass}>ยกเลิก</Link>
        <button type="submit" disabled={loading} className={submitClass}>
          {loading ? 'กำลังบันทึก…' : 'บันทึกรายการ'}
        </button>
      </div>
    </form>
  )
}
