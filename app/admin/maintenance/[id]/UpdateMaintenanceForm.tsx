'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Check } from 'lucide-react'
import { actionsClass, errorClass, panelClass, submitClass } from '@/components/admin/FormParts'
import { PRIORITY, PRIORITY_ORDER, STATUS, STATUS_ORDER } from '@/lib/maintenance'
import type { MaintenanceStatus, MaintenancePriority } from '@/lib/types/database'

export default function UpdateMaintenanceForm({
  requestId,
  initialStatus,
  initialPriority,
}: {
  requestId: string
  initialStatus: MaintenanceStatus
  initialPriority: MaintenancePriority
}) {
  const router = useRouter()
  const [status, setStatus] = useState(initialStatus)
  const [priority, setPriority] = useState(initialPriority)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const dirty = status !== initialStatus || priority !== initialPriority

  async function handleSave() {
    setError(null)
    setLoading(true)

    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: updateError } = await (supabase as any)
      .from('maintenance_requests')
      .update({ status, priority, updated_at: new Date().toISOString() })
      .eq('id', requestId)

    setLoading(false)
    if (updateError) {
      setError(updateError.message)
      return
    }

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  const step = STATUS_ORDER.indexOf(status)

  return (
    <section className={panelClass}>
      <h2 className="mb-4 font-bold text-lp-ink">ความคืบหน้า</h2>

      <ol aria-label="สถานะงาน" className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STATUS_ORDER.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
              className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 text-sm font-semibold transition-colors ${
                status === s ? `border-current ${STATUS[s].badge}` : 'border-lp-line bg-white text-lp-body hover:border-lp-orange'
              }`}
            >
              <span aria-hidden className={`grid size-8 place-items-center rounded-full text-white ${i <= step ? STATUS[s].dot : 'bg-[#cdd5e1]'}`}>
                {i < step ? <Check size={16} /> : i + 1}
              </span>
              {STATUS[s].label}
            </button>
          </li>
        ))}
      </ol>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-lp-ink">ความเร่งด่วน</legend>
        <div className="flex gap-2">
          {PRIORITY_ORDER.map(p => (
            <button
              key={p}
              type="button"
              aria-pressed={priority === p}
              onClick={() => setPriority(p)}
              className={`min-h-11 flex-1 cursor-pointer rounded-2xl border text-sm font-semibold transition-colors ${
                priority === p ? `border-current ${PRIORITY[p].badge}` : 'border-lp-line bg-white text-lp-body hover:border-lp-orange'
              }`}
            >
              {PRIORITY[p].label}
            </button>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className={errorClass}>{error}</p>}

      <div className={actionsClass}>
        {saved && <p role="status" className="mr-auto self-center text-sm font-semibold text-[#1f6b47]">บันทึกแล้ว</p>}
        <button type="button" onClick={handleSave} disabled={loading || !dirty} className={submitClass}>
          {loading ? 'กำลังบันทึก…' : 'บันทึกการเปลี่ยนแปลง'}
        </button>
      </div>
    </section>
  )
}
