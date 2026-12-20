'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft, Camera, Upload, CheckCircle, AlertCircle, Zap, Droplet } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import RobotMascot from '@/components/landing/RobotMascot'
import { Field, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/FormParts'
import { THAI_MONTHS, yearsAround } from '@/lib/months'

type ExtractedReading = { room: string; electric?: number; water?: number }
type ReadingError = { room: string; reason: string }

export default function MeterUploadPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ readings: ExtractedReading[]; errors: ReadingError[] } | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function pick(next: File | null) {
    if (preview) URL.revokeObjectURL(preview)
    setFile(next)
    setPreview(next ? URL.createObjectURL(next) : null)
    setResult(null)
    setError(null)
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) return

    setError(null)
    setResult(null)
    setLoading(true)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('reading_month', String(month))
    formData.append('reading_year', String(year))

    const res = await fetch('/api/admin/ocr', {
      method: 'POST',
      body: formData,
    })

    const body = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(body.error ?? 'Something went wrong')
      return
    }

    setResult(body)
  }

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-4xl p-5 sm:p-8`}>
      <Link href="/admin/meters" className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong">
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้าจดมิเตอร์
      </Link>

      <div className="mb-6 flex items-center gap-4">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-lp-orange-strong">
          <RobotMascot className="size-11" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">ให้ AI อ่านมิเตอร์</h1>
          <p className="mt-1 text-sm">อัปโหลดรูปกระดาษจดมิเตอร์ ระบบจะอ่านเลขของทุกห้องให้</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={panelClass}>
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Field label="เดือนของค่าที่จด">
            <select value={month} onChange={e => setMonth(Number(e.target.value))} className={inputClass}>
              {THAI_MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </select>
          </Field>
          <Field label="ปี">
            <select value={year} onChange={e => setYear(Number(e.target.value))} className={inputClass}>
              {yearsAround(now.getFullYear()).map(y => <option key={y} value={y}>{y + 543}</option>)}
            </select>
          </Field>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => pick(e.target.files?.[0] ?? null)} />
        <button
          type="button"
          disabled={loading}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault()
            const dropped = e.dataTransfer.files[0]
            if (!loading && dropped?.type.startsWith('image/')) pick(dropped)
          }}
          className={`flex min-h-56 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
            file ? 'border-lp-orange bg-lp-peach/30' : 'border-lp-orange/40 hover:border-lp-orange hover:bg-lp-peach/30'
          }`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={preview} src={preview} alt="" className={`max-h-72 rounded-2xl object-contain ${loading ? 'animate-pulse' : ''}`} onError={e => (e.currentTarget.style.display = 'none')} />
          ) : (
            <Camera size={40} aria-hidden className="text-lp-orange" />
          )}
          <span className="font-semibold text-lp-ink">{file ? file.name : 'กดเลือกรูป หรือลากรูปมาวาง'}</span>
          <span className="text-xs">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB · กดเพื่อเลือกใหม่` : 'ถ่ายให้ตรง สว่าง และเห็นตัวเลขครบ'}</span>
        </button>

        {error && <p role="alert" className={errorClass}>{error}</p>}

        <div className={actionsClass}>
          <Link href="/admin/meters" className={cancelClass}>ยกเลิก</Link>
          <button type="submit" disabled={loading || !file} className={`${submitClass} inline-flex items-center gap-2`}>
            <Upload size={15} />
            {loading ? 'กำลังอ่านรูป…' : 'อัปโหลดและอ่านค่า'}
          </button>
        </div>
      </form>

      {result && (
        <section aria-live="polite" className={`${panelClass} lp-rise mt-5`}>
          <h2 className="text-lg font-bold text-lp-ink">อ่านค่าได้ {result.readings.length} ห้อง</h2>
          <p className="mb-4 text-sm">
            ยังไม่บันทึกลงระบบ เปิดแต่ละห้องเพื่อตรวจสอบแล้วกด &quot;บันทึกมิเตอร์&quot;
            {result.errors.length > 0 && ` · อ่านไม่ได้ ${result.errors.length} ห้อง`}
          </p>

          <ul className="mb-4 grid gap-2 sm:grid-cols-2">
            {result.readings.map((r, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-[#dcefe3] px-4 py-2.5 text-sm text-[#1f6b47]">
                <CheckCircle size={16} aria-hidden className="shrink-0" />
                <b>ห้อง {r.room}</b>
                {r.electric != null && <span className="inline-flex items-center gap-1"><Zap size={13} aria-label="ไฟ" />{r.electric}</span>}
                {r.water != null && <span className="inline-flex items-center gap-1"><Droplet size={13} aria-label="น้ำ" />{r.water}</span>}
              </li>
            ))}
            {result.errors.map((err, i) => (
              <li key={`e${i}`} className="flex items-center gap-3 rounded-2xl bg-[#fdecec] px-4 py-2.5 text-sm text-[#b02222]">
                <AlertCircle size={16} aria-hidden className="shrink-0" />
                ห้อง {err.room}: {err.reason}
              </li>
            ))}
          </ul>

          <Link href={`/admin/meters?month=${month}&year=${year}`} className={`${submitClass} inline-flex items-center`}>
            ไปตรวจสอบทีละห้อง
          </Link>
        </section>
      )}
    </div>
  )
}
