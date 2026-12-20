'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Droplet, Home, Settings2, Sparkles, Zap } from 'lucide-react'
import { Field, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/FormParts'
import { THAI_MONTHS, yearsAround } from '@/lib/months'
import { useRate } from '@/lib/rates'

type RoomOption = { id: string; room_number: string; floor: number | null; rent_price: number }
type ConfirmedEntry = { previous: number; current: number; input_method: 'manual' | 'ocr'; ocr_batch_id: string | null }
type FieldOrigin = 'confirmed' | 'draft' | 'manual'
type FieldState = { prev: string; curr: string; origin: FieldOrigin; inputMethod: 'manual' | 'ocr'; batchId: string | null }

function fieldFor(
  type: 'electric' | 'water',
  roomId: string,
  isDefaultPeriod: boolean,
  prevReadings: Record<string, { electric?: number; water?: number }>,
  confirmedByRoom: Record<string, { electric?: ConfirmedEntry; water?: ConfirmedEntry }>,
  ocrDraftByRoom: Record<string, { electric?: number; water?: number }>,
  ocrBatchId: string | null,
): FieldState {
  const historicalPrev = prevReadings[roomId]?.[type] ?? 0
  const confirmed = isDefaultPeriod ? confirmedByRoom[roomId]?.[type] : undefined
  if (confirmed) {
    return { prev: String(confirmed.previous), curr: String(confirmed.current), origin: 'confirmed', inputMethod: confirmed.input_method, batchId: confirmed.ocr_batch_id }
  }
  const draft = isDefaultPeriod ? ocrDraftByRoom[roomId]?.[type] : undefined
  if (draft != null) {
    return { prev: String(historicalPrev), curr: String(draft), origin: 'draft', inputMethod: 'ocr', batchId: ocrBatchId }
  }
  return { prev: String(historicalPrev), curr: '', origin: 'manual', inputMethod: 'manual', batchId: null }
}

export default function MeterManualForm({
  rooms,
  prevReadings,
  confirmedByRoom,
  ocrDraftByRoom,
  ocrBatchId,
  ocrImageUrl,
  defaultMonth,
  defaultYear,
  initialRoomId,
}: {
  rooms: RoomOption[]
  prevReadings: Record<string, { electric?: number; water?: number }>
  confirmedByRoom: Record<string, { electric?: ConfirmedEntry; water?: ConfirmedEntry }>
  ocrDraftByRoom: Record<string, { electric?: number; water?: number }>
  ocrBatchId: string | null
  ocrImageUrl?: string | null
  defaultMonth: number
  defaultYear: number
  initialRoomId?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedRoom, setSavedRoom] = useState<string | null>(null)

  const startId = (initialRoomId && rooms.some(r => r.id === initialRoomId))
    ? initialRoomId
    : rooms[0]?.id ?? ''

  const [roomId, setRoomId] = useState(startId)
  // เดือน/ปี มาจาก URL เพื่อให้ server โหลดค่าของรอบนั้นจริงๆ
  const month = defaultMonth
  const year = defaultYear
  const goToPeriod = (m: number, y: number) => router.replace(`/admin/meters/new?month=${m}&year=${y}&room=${roomId}`)

  const initElectric = fieldFor('electric', startId, true, prevReadings, confirmedByRoom, ocrDraftByRoom, ocrBatchId)
  const initWater = fieldFor('water', startId, true, prevReadings, confirmedByRoom, ocrDraftByRoom, ocrBatchId)

  const [eField, setEField] = useState<FieldState>(initElectric)
  const [wField, setWField] = useState<FieldState>(initWater)

  // อัตราตั้งที่หน้ารายการมิเตอร์
  const eRate = parseFloat(useRate('electric')) || 8
  const wRate = parseFloat(useRate('water')) || 18

  // Re-derive prefill when the room changes. Adjusted during render
  // (not an effect) per React's "adjusting state when a prop changes" pattern.
  const [prevRoomId, setPrevRoomId] = useState(roomId)
  if (roomId !== prevRoomId) {
    setPrevRoomId(roomId)
    setEField(fieldFor('electric', roomId, true, prevReadings, confirmedByRoom, ocrDraftByRoom, ocrBatchId))
    setWField(fieldFor('water', roomId, true, prevReadings, confirmedByRoom, ocrDraftByRoom, ocrBatchId))
  }

  // ── Derived preview values ──────────────────────────────────────────────
  const ePrevInt = parseInt(eField.prev) || 0
  const wPrevInt = parseInt(wField.prev) || 0
  const eCurrInt = eField.curr !== '' ? parseInt(eField.curr) : NaN
  const wCurrInt = wField.curr !== '' ? parseInt(wField.curr) : NaN
  const eUnits   = !isNaN(eCurrInt) ? Math.max(0, eCurrInt - ePrevInt) : null
  const wUnits   = !isNaN(wCurrInt) ? Math.max(0, wCurrInt - wPrevInt) : null
  const eAmount  = eUnits != null && eRate > 0 ? Math.round(eUnits * eRate) : null
  const wAmount  = wUnits != null && wRate > 0 ? Math.round(wUnits * wRate) : null
  const selectedRoom = rooms.find(r => r.id === roomId)
  const rent     = selectedRoom?.rent_price ?? 0
  const hasAny   = eUnits != null || wUnits != null

  // Only show total row when both amounts are known
  const showTotal = eAmount != null && wAmount != null
  const total = (eAmount ?? 0) + (wAmount ?? 0) + rent

  const isEditingConfirmed = eField.origin === 'confirmed' || wField.origin === 'confirmed'

  // ── เลื่อนห้อง ──────────────────────────────────────────────────────────
  const roomIndex = rooms.findIndex(r => r.id === roomId)
  const previousRoom = rooms[roomIndex - 1]
  const nextRoom = rooms[roomIndex + 1]

  function showRoom(id: string) {
    setError(null)
    setRoomId(id)
    window.history.replaceState(null, '', `/admin/meters/new?month=${month}&year=${year}&room=${id}`)
  }

  /** เปลี่ยนห้องโดยผู้ใช้ — ถามก่อนถ้ามีเลขที่พิมพ์ไว้ยังไม่บันทึก */
  function changeRoom(id: string) {
    const dirty = (['electric', 'water'] as const).some(type => {
      const base = fieldFor(type, roomId, true, prevReadings, confirmedByRoom, ocrDraftByRoom, ocrBatchId)
      const field = type === 'electric' ? eField : wField
      return field.curr !== base.curr || field.prev !== base.prev
    })
    if (dirty && savedRoom !== roomId && !window.confirm('เลขที่กรอกไว้ยังไม่ได้บันทึก เปลี่ยนห้องเลยไหม?')) return
    setSavedRoom(null)
    showRoom(id)
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (isNaN(eCurrInt) || isNaN(wCurrInt)) {
      setError('กรุณากรอกเลขมิเตอร์ให้ครบทั้งไฟฟ้าและน้ำ')
      return
    }
    if (eCurrInt < ePrevInt) {
      setError('เลขมิเตอร์ไฟฟ้าใหม่ต้องมากกว่าหรือเท่ากับเลขก่อน')
      return
    }
    if (wCurrInt < wPrevInt) {
      setError('เลขมิเตอร์น้ำใหม่ต้องมากกว่าหรือเท่ากับเลขก่อน')
      return
    }

    const goNext = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'next'
    setSavedRoom(null)
    setLoading(true)
    const res = await fetch('/api/admin/meter-reading', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        room_id: roomId,
        reading_month: month,
        reading_year: year,
        electric_previous: ePrevInt,
        electric_current: eCurrInt,
        electric_input_method: eField.inputMethod,
        electric_ocr_batch_id: eField.batchId,
        water_previous: wPrevInt,
        water_current: wCurrInt,
        water_input_method: wField.inputMethod,
        water_ocr_batch_id: wField.batchId,
      }),
    })

    const body = await res.json()
    if (!res.ok) {
      setError(body.error ?? 'Something went wrong')
      setLoading(false)
      return
    }

    if (goNext && nextRoom) {
      // โหลดค่าที่เพิ่งบันทึกใหม่ แล้วไปห้องถัดไปโดยไม่ออกจากหน้า
      setSavedRoom(roomId)
      showRoom(nextRoom.id)
      setLoading(false)
      router.refresh()
      return
    }

    router.push(`/admin/meters?month=${month}&year=${year}`)
    router.refresh()
  }

  if (rooms.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-lp-orange/40 bg-white p-12 text-center">
        <p className="text-sm">ไม่มีห้องที่มีผู้เช่า</p>
        <Link href="/admin/tenants/new" className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline underline-offset-4">เพิ่มผู้เช่า</Link>
      </div>
    )
  }

  const sections = [
    { title: 'ไฟฟ้า', icon: Zap, tone: 'text-lp-orange-strong', tint: 'bg-[#fff6ee]', field: eField, set: setEField, units: eUnits, amount: eAmount, rate: eRate },
    { title: 'น้ำ', icon: Droplet, tone: 'text-[#3567a8]', tint: 'bg-[#f3f8fe]', field: wField, set: setWField, units: wUnits, amount: wAmount, rate: wRate },
  ]

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className={panelClass}>
        <nav aria-label="เลื่อนห้อง" className="mb-4 flex items-center justify-between gap-2">
          {[previousRoom, nextRoom].map((target, i) => (
            <button
              key={i}
              type="button"
              disabled={!target}
              onClick={() => target && changeRoom(target.id)}
              className={`flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-lp-line px-4 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/40 disabled:invisible ${i === 1 ? 'order-3' : ''}`}
            >
              {i === 0 && <ChevronLeft size={16} aria-hidden />}
              {target ? `ห้อง ${target.room_number}` : ''}
              {i === 1 && <ChevronRight size={16} aria-hidden />}
            </button>
          ))}
          <p className="order-2 text-center">
            <b className="block text-lg text-lp-ink">ห้อง {selectedRoom?.room_number}</b>
            <span className="text-xs tabular-nums">{roomIndex + 1} จาก {rooms.length}</span>
          </p>
        </nav>

        {savedRoom && (
          <p role="status" className="mb-4 rounded-2xl bg-[#dcefe3] px-4 py-2.5 text-sm text-[#1f6b47]">
            บันทึกห้อง {rooms.find(r => r.id === savedRoom)?.room_number} แล้ว
          </p>
        )}

        <p className="mb-5 text-sm">
          {isEditingConfirmed ? 'ห้องนี้บันทึกมิเตอร์เดือนนี้ไว้แล้ว แก้ไขแล้วกดบันทึกเพื่ออัปเดต' : 'เลือกห้องแล้วกรอกเลขมิเตอร์ปัจจุบัน'}
        </p>

        {(eField.origin === 'draft' || wField.origin === 'draft') && ocrImageUrl && (
          <figure className="mb-5 rounded-2xl bg-lp-bg p-3">
            <figcaption className="mb-2 text-sm font-semibold text-lp-ink">รูปที่ AI ใช้อ่านค่า</figcaption>
            <a href={ocrImageUrl} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ocrImageUrl} alt="รูปมิเตอร์ที่อัปโหลด" className="max-h-72 rounded-xl object-contain" />
            </a>
          </figure>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="ห้อง">
            <select value={roomId} onChange={e => changeRoom(e.target.value)} className={inputClass}>
              {rooms.map(r => <option key={r.id} value={r.id}>ห้อง {r.room_number}</option>)}
            </select>
          </Field>
          <Field label="เดือน">
            <select value={month} onChange={e => goToPeriod(Number(e.target.value), year)} className={inputClass}>
              {THAI_MONTHS.map((label, i) => <option key={label} value={i + 1}>{label}</option>)}
            </select>
          </Field>
          <Field label="ปี">
            <select value={year} onChange={e => goToPeriod(month, Number(e.target.value))} className={inputClass}>
              {yearsAround(year).map(y => <option key={y} value={y}>{y + 543}</option>)}
            </select>
          </Field>
        </div>

        {sections.map(({ title, icon: Icon, tone, field, set }) => (
          <fieldset key={title} className="mt-4 rounded-2xl bg-lp-bg p-4">
            <legend className="sr-only">{title}</legend>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Icon size={18} aria-hidden className={tone} />
              <span aria-hidden className={`font-bold ${tone}`}>{title}</span>
              {field.origin === 'draft' && <OcrHint />}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="ครั้งก่อน">
                <input type="number" aria-label={`เลขมิเตอร์${title}ครั้งก่อน`} value={field.prev} onChange={e => set(f => ({ ...f, prev: e.target.value }))} min={0} className={inputClass} />
              </Field>
              <Field label="ครั้งนี้">
                <input type="number" aria-label={`เลขมิเตอร์${title}ครั้งนี้`} value={field.curr} onChange={e => set(f => ({ ...f, curr: e.target.value }))} min={0} placeholder="เลขใหม่" required className={`${inputClass} font-bold`} />
              </Field>
            </div>
          </fieldset>
        ))}

        {error && <p role="alert" className={errorClass}>{error}</p>}

        <div className={`${actionsClass} flex-wrap`}>
          <Link href={`/admin/meters?month=${month}&year=${year}`} className={cancelClass}>ยกเลิก</Link>
          <button type="submit" disabled={loading} className={nextRoom ? `${cancelClass} cursor-pointer disabled:opacity-60` : submitClass}>
            {loading ? 'กำลังบันทึก…' : 'บันทึกมิเตอร์'}
          </button>
          {nextRoom && (
            <button type="submit" value="next" disabled={loading} className={`${submitClass} inline-flex items-center gap-1.5`}>
              บันทึกแล้วไปห้อง {nextRoom.room_number}
              <ChevronRight size={16} aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* สรุปก่อนบันทึก */}
      <aside aria-label="สรุปก่อนบันทึก" className={`${panelClass} md:sticky md:top-6`}>
        <h2 className="font-bold text-lp-ink">สรุปก่อนบันทึก</h2>
        <p className="mb-4 text-sm">ห้อง {selectedRoom?.room_number} · {THAI_MONTHS[month - 1]} {year + 543}</p>

        {!hasAny ? (
          <p className="rounded-2xl border border-dashed border-lp-line px-4 py-8 text-center text-sm">กรอกเลขครั้งนี้เพื่อดูสรุปที่นี่</p>
        ) : (
          <>
            {sections.map(({ title, icon: Icon, tone, tint, field, units, amount, rate }) => (
              <div key={title} className={`mb-2 rounded-2xl px-4 py-3.5 ${tint}`}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold"><Icon size={14} aria-hidden className={tone} /> {title}</span>
                  {units != null && <span className={`text-lg font-bold ${tone}`}>{units} หน่วย</span>}
                </div>
                {units != null && (
                  <>
                    <p className="text-sm text-lp-ink">{field.prev || 0} → {field.curr}</p>
                    <p className={`mt-1 text-sm ${tone}`}>{units} × ฿{rate} = <b>฿{amount?.toLocaleString('th-TH')}</b></p>
                  </>
                )}
              </div>
            ))}

            {showTotal && (
              <dl className="mt-5 space-y-2 border-t border-lp-line pt-4 text-sm">
                {[
                  { label: 'ค่าไฟ', icon: Zap, value: eAmount! },
                  { label: 'ค่าน้ำ', icon: Droplet, value: wAmount! },
                  { label: 'ค่าเช่า', icon: Home, value: rent },
                ].map(({ label, icon: Icon, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <dt className="inline-flex items-center gap-1.5"><Icon size={14} aria-hidden /> {label}</dt>
                    <dd className="font-semibold text-lp-ink">฿{value.toLocaleString('th-TH')}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-lp-line pt-3">
                  <dt className="font-bold text-lp-ink">รวม (ประมาณ)</dt>
                  <dd className="text-xl font-bold text-lp-orange-strong">฿{total.toLocaleString('th-TH')}</dd>
                </div>
              </dl>
            )}
            {showTotal && <p className="mt-2 text-xs">* ยอดจริงคำนวณตอนออกบิล</p>}
          </>
        )}
        <Link href="/admin/meters" className="mt-4 flex items-center gap-1.5 text-xs hover:text-lp-orange-strong">
          <Settings2 size={12} /> แก้อัตราค่าน้ำ-ไฟ
        </Link>
      </aside>
    </form>
  )
}

function OcrHint() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-xs font-semibold text-[#92500a]">
      <Sparkles size={11} aria-hidden />
      จาก OCR ตรวจสอบก่อนบันทึก
    </span>
  )
}
