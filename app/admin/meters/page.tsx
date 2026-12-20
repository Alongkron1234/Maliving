import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Camera, Zap } from 'lucide-react'
import { notoSansThai } from '@/components/landing/font'
import { THAI_MONTHS } from '@/lib/months'
import type { MeterReading, OcrReading } from '@/lib/types/database'
import MonthFilter from '@/components/admin/MonthFilter'
import RateSettings from './RateSettings'
import MeterTable from './MeterTable'

type RoomRow = { id: string; room_number: string; floor: number | null; status: string }
type PrevRow  = { room_id: string; meter_type: string; current_reading: number; reading_month: number; reading_year: number }

export default async function MetersPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string }>
}) {
  const { month: monthStr, year: yearStr } = await searchParams
  const now = new Date()
  const month = parseInt(monthStr ?? String(now.getMonth() + 1))
  const year  = parseInt(yearStr  ?? String(now.getFullYear()))

  const supabase = await createClient()

  const [{ data: rawRooms }, { data: rawReadings }, { data: rawPrevAll }, { data: rawOcrBatch }] = await Promise.all([
    supabase.from('rooms').select('id, room_number, floor, status'),
    supabase
      .from('meter_readings')
      .select('*')
      .eq('reading_month', month)
      .eq('reading_year', year),
    // All readings before the selected month (for "เลขก่อน" fallback)
    supabase
      .from('meter_readings')
      .select('room_id, meter_type, current_reading, reading_month, reading_year')
      .order('reading_year',  { ascending: false })
      .order('reading_month', { ascending: false }),
    // Latest unconfirmed OCR draft for this month/year, if any
    supabase
      .from('ocr_batches')
      .select('id, raw_result')
      .eq('reading_month', month)
      .eq('reading_year', year)
      .eq('status', 'done')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const rooms: RoomRow[]      = ((rawRooms    as unknown as RoomRow[])    ?? [])
    .slice()
    .sort((a, b) => a.room_number.localeCompare(b.room_number, 'th', { numeric: true }))
  const readings: MeterReading[] = (rawReadings as unknown as MeterReading[]) ?? []
  const prevAll: PrevRow[]    = (rawPrevAll  as unknown as PrevRow[])   ?? []

  // Draft readings from the latest OCR batch, matched by room_id (not room_number —
  // a deleted-then-recreated room with the same number must not inherit a stale draft).
  // These are not in meter_readings yet — admin must open the room and confirm.
  const ocrDraftByRoom: Record<string, { electric?: number; water?: number }> = {}
  if (rawOcrBatch) {
    const batch = rawOcrBatch as unknown as { id: string; raw_result: { readings: OcrReading[] } | null }
    const currentRoomIds = new Set(rooms.map(r => r.id))
    for (const r of batch.raw_result?.readings ?? []) {
      if (!r.room_id || !currentRoomIds.has(r.room_id)) continue
      ocrDraftByRoom[r.room_id] = { electric: r.electric, water: r.water }
    }
  }

  // Pivot current-month readings
  const readingsByRoom: Record<string, { electric?: MeterReading; water?: MeterReading }> = {}
  for (const r of readings) {
    if (!readingsByRoom[r.room_id]) readingsByRoom[r.room_id] = {}
    if (r.meter_type === 'electric') readingsByRoom[r.room_id].electric = r
    else readingsByRoom[r.room_id].water = r
  }

  // Most recent reading BEFORE the selected month, per room+type
  const prevByRoom: Record<string, { electric?: number; water?: number }> = {}
  for (const r of prevAll) {
    const beforeMonth = r.reading_year < year || (r.reading_year === year && r.reading_month < month)
    if (!beforeMonth) continue
    if (!prevByRoom[r.room_id]) prevByRoom[r.room_id] = {}
    if (r.meter_type === 'electric' && prevByRoom[r.room_id].electric == null) {
      prevByRoom[r.room_id].electric = r.current_reading
    }
    if (r.meter_type === 'water' && prevByRoom[r.room_id].water == null) {
      prevByRoom[r.room_id].water = r.current_reading
    }
  }

  // ห้องที่ต้องจด = มีผู้เช่า
  const occupied = rooms.filter(r => r.status === 'occupied')
  const done = occupied.filter(r => readingsByRoom[r.id]?.electric && readingsByRoom[r.id]?.water).length
  const percent = occupied.length ? Math.round((done / occupied.length) * 100) : 0
  const waiting = occupied.filter(r => !readingsByRoom[r.id] && ocrDraftByRoom[r.id]).length

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-7xl p-5 sm:p-8`}>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-lp-ink">จดมิเตอร์น้ำ-ไฟ</h1>
          <p className="mt-1 text-sm">ประจำเดือน{THAI_MONTHS[month - 1]} {year + 543}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/meters/upload" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-lp-line bg-white px-5 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/40">
            <Camera size={16} />
            ถ่ายรูปมิเตอร์ (OCR)
          </Link>
          <Link href={`/admin/meters/new?month=${month}&year=${year}`} className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-lp-orange-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009]">
            <Plus size={16} className="transition-transform duration-300 group-hover:rotate-90" />
            กรอกเอง
          </Link>
        </div>
      </header>

      <section aria-label="ความคืบหน้าการจดมิเตอร์" className="mb-5 flex items-center gap-4 rounded-3xl border border-lp-line bg-white p-4 shadow-lp sm:p-5">
        <div aria-hidden className="grid size-20 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#2f8a5b ${percent}%, var(--color-lp-peach) 0)` }}>
          <span className="grid size-14 place-items-center rounded-full bg-white text-lp-orange-strong">
            <Zap size={24} />
          </span>
        </div>
        <div>
          <p className="text-lg font-bold text-lp-ink">จดแล้ว {done} จาก {occupied.length} ห้องที่มีผู้เช่า</p>
          <p className="text-sm">
            {waiting > 0 ? `มี ${waiting} ห้องที่ AI อ่านค่าแล้ว รอกดตรวจสอบและยืนยัน` : done < occupied.length ? 'กดการ์ดห้องเพื่อกรอกเลขมิเตอร์' : 'ครบแล้ว ออกบิลเดือนนี้ได้'}
          </p>
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <MonthFilter path="/admin/meters" currentMonth={month} currentYear={year} />
        <RateSettings />
      </div>

      <MeterTable
        rooms={rooms}
        readingsByRoom={readingsByRoom}
        prevByRoom={prevByRoom}
        ocrDraftByRoom={ocrDraftByRoom}
        month={month}
        year={year}
      />
    </div>
  )
}
