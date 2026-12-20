'use client'

import { X } from 'lucide-react'
import { useActionState, useRef, useState } from 'react'
import { submitInquiry } from '@/app/(marketing)/actions'
import { baht, maliving } from '@/lib/maliving-config'
import type { InquiryState } from '@/lib/inquiry'

const field = 'mt-1 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-base text-lp-ink'

function InquiryForm() {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, { status: 'idle' })

  if (state.status === 'success') {
    return (
      <p role="status" className="mt-4 rounded-xl bg-green-50 p-4 font-medium text-green-800">
        ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับเพื่อนัดดูห้อง
      </p>
    )
  }

  const error = (key: keyof NonNullable<InquiryState['errors']>) =>
    state.errors?.[key] && (
      <span id={`err-${key}`} className="mt-1 block text-sm text-red-700">{state.errors[key]}</span>
    )
  const invalid = (key: keyof NonNullable<InquiryState['errors']>) => ({
    'aria-invalid': Boolean(state.errors?.[key]),
    'aria-describedby': state.errors?.[key] ? `err-${key}` : undefined,
  })

  return (
    <form action={action} noValidate className="mt-4 space-y-4">
      {state.message && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{state.message}</p>}
      <label className="block text-sm font-medium text-lp-ink">
        ชื่อ
        <input name="name" autoComplete="name" maxLength={80} required defaultValue={state.values?.name} {...invalid('name')} className={field} />
        {error('name')}
      </label>
      <label className="block text-sm font-medium text-lp-ink">
        เบอร์โทร
        <input name="phone" type="tel" autoComplete="tel" maxLength={20} required defaultValue={state.values?.phone} {...invalid('phone')} className={field} />
        {error('phone')}
      </label>
      <label className="block text-sm font-medium text-lp-ink">
        ชั้นที่สนใจ
        {/* key: ให้ select รับ defaultValue ใหม่หลัง React reset ฟอร์ม */}
        <select key={state.values?.preferred_floor} name="preferred_floor" required defaultValue={state.values?.preferred_floor ?? '1'} {...invalid('preferred_floor')} className={field}>
          {maliving.floors.map((f) => (
            <option key={f.floor} value={f.floor}>ชั้น {f.floor} ({baht(f.price)})</option>
          ))}
        </select>
        {error('preferred_floor')}
      </label>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-lp-orange-strong py-3 font-bold text-white disabled:opacity-60">
        {pending ? 'กำลังส่ง…' : 'ส่งคำขอนัดดูห้อง'}
      </button>
    </form>
  )
}

export default function InquiryModal() {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  // เปลี่ยน key ตอนปิด เพื่อให้เปิดครั้งหน้าได้ฟอร์มเปล่า
  const [formKey, setFormKey] = useState(0)

  return (
    <>
      <button
        ref={opener}
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="rounded-lg bg-lp-orange-strong px-8 py-3 font-bold text-white hover:bg-lp-ink"
      >
        นัดดูห้อง
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="inquiry-title"
        onClose={() => {
          setFormKey((k) => k + 1)
          opener.current?.focus()
        }}
        className="m-auto max-h-[90svh] w-[min(28rem,94vw)] rounded-2xl bg-white p-6 text-left backdrop:bg-black/60"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="inquiry-title" className="text-xl font-bold text-lp-ink">ติดต่อเรา / นัดดูห้อง</h2>
          <button type="button" aria-label="ปิดแบบฟอร์ม" onClick={() => dialog.current?.close()} className="grid size-9 shrink-0 place-items-center rounded-full border border-lp-line">
            <X size={16} aria-hidden />
          </button>
        </div>
        <InquiryForm key={formKey} />
      </dialog>
    </>
  )
}
