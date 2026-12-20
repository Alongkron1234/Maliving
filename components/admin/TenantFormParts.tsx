// ชิ้นส่วนที่ฟอร์มเพิ่ม/แก้ไขผู้เช่าใช้ร่วมกัน
import { RoomWindow, roofTiles } from '@/components/admin/Building'
import { stayedFor } from '@/lib/stayed'

export const inputClass =
  'w-full h-12 px-4 bg-white border border-lp-line rounded-2xl text-base text-lp-ink outline-none transition-all ' +
  'placeholder:text-sm placeholder:text-lp-body/60 focus:border-lp-orange focus:ring-4 focus:ring-lp-peach'

export const panelClass = 'rounded-3xl border border-lp-line bg-white p-6 shadow-lp'
export const errorClass = 'mt-5 rounded-2xl bg-[#fdecec] px-4 py-2.5 text-sm text-[#b02222]'
export const actionsClass = 'mt-6 flex justify-end gap-3 border-t border-lp-line pt-5'
export const cancelClass =
  'inline-flex min-h-11 items-center rounded-full border border-lp-line px-6 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/40'
export const submitClass =
  'min-h-11 cursor-pointer rounded-full bg-lp-orange-strong px-6 text-sm font-semibold text-white transition-colors hover:bg-[#8f4009] disabled:cursor-not-allowed disabled:opacity-60'

export function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-2 block text-sm font-semibold text-lp-ink">{label}</span>
      {children}
    </label>
  )
}

/** หน้าต่างห้องตัวอย่าง — ไฟติดเมื่อกรอกชื่อ */
export function TenantPreview({ name, room, moveIn }: { name: string; room: string | null; moveIn: string }) {
  const date = moveIn ? new Date(moveIn) : null
  return (
    <aside aria-label="ตัวอย่างผู้เช่า" className="order-1 overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp md:sticky md:top-6 md:order-2">
      <div aria-hidden className="bg-[#f8ddb8]">
        <div className={`h-3 ${roofTiles}`} />
        <div className="flex flex-col items-center gap-3 pt-5">
          <span className="rounded-md bg-lp-ink px-3 py-0.5 text-lg font-bold text-white">{room ? `ห้อง ${room}` : 'ยังไม่เลือกห้อง'}</span>
          <RoomWindow people={name ? 1 : 0} shirt={Number(room) || 0} className="h-32 w-28" />
        </div>
        <div className="mt-3 h-2.5 bg-[#d9661f]" />
      </div>
      <div className="p-4 text-center">
        <p className="truncate text-xl font-bold text-lp-ink">{name || 'ชื่อผู้เช่า'}</p>
        {date && (
          <p className="text-sm">
            เข้าพัก {date.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
            <span className="block text-xs">{stayedFor(moveIn)}</span>
          </p>
        )}
      </div>
    </aside>
  )
}
