// หน้าห้องหนึ่งห้อง (ประตู หน้าต่าง กระถาง) — ลูกเล่นตอนชี้ต้องมี ancestor ที่มี class "group"
import { Wrench } from 'lucide-react'
import { RoomWindow, roofTiles } from '@/components/admin/Building'
import type { RoomStatus } from '@/lib/types/database'

const badges: Record<RoomStatus, { label: string; className: string }> = {
  occupied:    { label: 'มีผู้เช่า', className: 'bg-white text-lp-orange-strong' },
  available:   { label: 'ว่าง',      className: 'bg-[#2f8a5b] text-white' },
  maintenance: { label: 'ซ่อมบำรุง', className: 'bg-[#31508f] text-white' },
}

export default function RoomFront({
  number,
  floor,
  status,
  people,
  large,
}: {
  number: string
  floor: number | null
  status: RoomStatus
  people: number
  large?: boolean
}) {
  const vacant = status === 'available'
  const arched = (floor ?? 1) > 1
  const badge = badges[status]

  return (
    <div className={`relative flex flex-col bg-[#f8ddb8] ${large ? 'h-full justify-end' : ''}`}>
      <div aria-hidden className={`absolute inset-x-0 top-0 h-3 ${roofTiles}`} />
      <span className={`absolute right-3 top-6 z-10 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${badge.className}`}>{badge.label}</span>
      <div
        className={`mx-4 mt-6 flex flex-col items-center bg-[#eeb782] pt-3 ${arched ? 'rounded-t-[50%_3.5rem] border-t-[5px] border-[#d9661f]' : 'rounded-t-lg'} ${large ? 'mt-12 pt-6' : ''}`}
      >
        <p className={`rounded-md bg-lp-ink px-3 py-0.5 font-bold text-white ${large ? 'text-lg' : 'text-sm'}`}>ห้อง {number}</p>
        <div aria-hidden className={`mt-2 flex items-end justify-center gap-3 ${large ? '[zoom:1.6]' : ''}`}>
          <Plant />
          <span className="relative h-24 w-14 [perspective:240px]">
            <span className={`absolute inset-0 rounded-t-md ${vacant ? 'bg-[#ffe3a8]' : 'bg-[#5c6b78]'}`} />
            <span
              className={`absolute inset-0 origin-left rounded-t-md border-2 border-[#5c6b78] bg-[#7d8c99] transition-transform duration-500 ease-out motion-reduce:transition-none ${
                vacant ? 'group-hover:[transform:rotateY(-58deg)]' : ''
              }`}
            >
              {vacant && (
                <span className="lp-sign absolute left-1/2 top-3 -ml-5 w-10 rounded border border-[#8a6420] bg-[#ffd27a] text-center text-[11px] font-bold text-lp-ink">ว่าง</span>
              )}
              {status === 'maintenance' && (
                <span className="absolute left-1/2 top-3 -ml-4 grid size-8 place-items-center rounded-full bg-[#31508f] text-white">
                  <Wrench size={17} className="origin-bottom-left transition-transform duration-300 group-hover:-rotate-45" />
                </span>
              )}
              <span className="absolute right-1.5 top-14 size-2 rounded-full bg-[#ffd27a]" />
            </span>
          </span>
          <RoomWindow people={people} shirt={Number(number) || 0} className="mb-6 h-[3.25rem] w-11 shrink-0" />
        </div>
      </div>
      <div aria-hidden className="h-2 bg-[#d9661f]" />
    </div>
  )
}

function Plant() {
  return (
    <svg viewBox="0 0 28 40" className="h-10 w-7 shrink-0 origin-bottom transition-transform duration-500 group-hover:rotate-6 motion-reduce:transition-none">
      <path d="M14 26 C4 22 2 10 6 8 C13 10 14 20 14 26 C14 14 18 4 23 4 C27 12 20 24 14 26Z" fill="#6f9a2e" />
      <path d="M7 26h14l-2.5 13h-9Z" fill="#c4562b" />
    </svg>
  )
}
