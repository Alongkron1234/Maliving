import Link from 'next/link'
import { AlertTriangle, Check, Clock, Gauge, Wrench, type LucideIcon } from 'lucide-react'

export type RoomState = 'paid' | 'unpaid' | 'overdue' | 'nobill' | 'vacant' | 'maintenance'

export type RoomTile = {
  id: string
  number: string
  floor: number | null
  rent: number
  state: RoomState
  tenants: string[]
  amount: number | null
  needsMeter: boolean
}

const stateLabel: Record<RoomState, string> = {
  paid: 'ชำระแล้ว',
  unpaid: 'รอชำระ',
  overdue: 'เกินกำหนด',
  nobill: 'ยังไม่ออกบิล',
  vacant: 'ห้องว่าง',
  maintenance: 'ซ่อมบำรุง',
}

// ใบบิลที่ติดบนประตู: สีและสัญลักษณ์บอกสถานะ (คำอธิบายอยู่ใต้ตึก)
type SlipState = 'paid' | 'unpaid' | 'overdue' | 'nobill'
const slips: Record<SlipState, { icon: LucideIcon | null; paper: string; badge: string }> = {
  nobill:  { icon: null,          paper: 'border-dashed border-white/90 bg-white/20', badge: '' },
  unpaid:  { icon: Clock,         paper: 'border-[#e0a100] bg-white',                 badge: 'bg-[#e0a100] text-white' },
  overdue: { icon: AlertTriangle, paper: 'border-[#c42b2b] bg-[#fdecec] lp-slip-alert', badge: 'bg-[#c42b2b] text-white' },
  paid:    { icon: Check,         paper: 'border-[#2f8a5b] bg-white',                 badge: 'bg-[#2f8a5b] text-white' },
}

function BillSlip({ state, className = '' }: { state: SlipState; className?: string }) {
  const { icon: Icon, paper, badge } = slips[state]
  return (
    <span className={`flex h-9 w-7 flex-col gap-1 rounded-sm border-2 px-1 pt-1.5 ${paper} ${className}`}>
      {state !== 'nobill' && (
        <>
          <span className="h-0.5 rounded bg-lp-ink/25" />
          <span className="h-0.5 w-3/4 rounded bg-lp-ink/25" />
        </>
      )}
      {Icon && (
        <span className={`absolute -bottom-1.5 -right-1.5 grid size-5 place-items-center rounded-full ${badge}`}>
          <Icon size={12} strokeWidth={3} />
        </span>
      )}
    </span>
  )
}

const shirts = ['#31508f', '#2f8a5b', '#a84e0c', '#8a4f7d']

// หน้าต่างบานเกล็ด: มีผู้เช่าจะเปิดไฟและมีคนยืนอยู่ (สองคนขึ้นไปแสดงสองคน)
export function RoomWindow({ people, shirt, className = '' }: { people: number; shirt: number; className?: string }) {
  const xs = people > 1 ? [14, 30] : people === 1 ? [22] : []
  return (
    <svg viewBox="0 0 44 52" className={className}>
      <rect width="44" height="52" fill={people ? '#ffd27a' : '#8b98a3'} />
      {[9, 18, 27].map(y => (
        <rect key={y} y={y} width="44" height="2" fill="#16213a" opacity={people ? 0.12 : 0.3} />
      ))}
      {xs.map((x, i) => (
        <g key={x} className="origin-bottom transition-transform duration-300 [transform-box:fill-box] group-hover:-translate-y-1 motion-reduce:transition-none">
          <path d={`M${x - 12} 52 C${x - 12} 30 ${x + 12} 30 ${x + 12} 52 Z`} fill={shirts[(shirt + i) % shirts.length]} />
          <circle cx={x} cy="25" r="9" fill="#f2c29b" />
          <path d={`M${x - 9.5} 25 C${x - 10} 12 ${x + 10} 12 ${x + 9.5} 25 C${x + 5} 19 ${x - 3} 23 ${x - 9.5} 25 Z`} fill="#3a2a22" />
          <circle cx={x - 3.2} cy="27" r="1.2" fill="#3a2a22" />
          <circle cx={x + 3.2} cy="27" r="1.2" fill="#3a2a22" />
          <path d={`M${x - 3} 30.5 Q${x} 33 ${x + 3} 30.5`} fill="none" stroke="#3a2a22" strokeWidth="1" strokeLinecap="round" />
        </g>
      ))}
      <rect x="1.5" y="1.5" width="41" height="49" fill="none" stroke="#5c6b78" strokeWidth="3" />
    </svg>
  )
}

function MeterBox({ needed, className = '' }: { needed: boolean; className?: string }) {
  return (
    <span
      className={`grid size-7 place-items-center rounded-full border-2 bg-white ${
        needed ? 'lp-meter-due border-lp-orange-strong text-lp-orange-strong' : 'border-[#2f8a5b] text-[#2f8a5b]'
      } ${className}`}
    >
      <Gauge size={15} strokeWidth={2.5} />
    </span>
  )
}

// สีตัวตึกอ้างอิงจากภาพวาดหอจริง (public/images/maliving-hero.webp)
export const roofTiles = 'bg-[#c4562b] bg-[repeating-linear-gradient(90deg,transparent_0_12px,rgb(0_0_0/0.16)_12px_15px)]'
const balusters = 'bg-[repeating-linear-gradient(90deg,#fff3e2_0_5px,transparent_5px_13px)]'
const breezeBlocks = 'bg-[#e9e2d8] bg-[radial-gradient(circle,#b9ab99_4px,transparent_5px)] bg-[length:18px_18px]'

export default function Building({ rooms }: { rooms: RoomTile[] }) {
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => (b ?? 0) - (a ?? 0))

  return (
    <div>
      <div aria-hidden className={`h-7 [clip-path:polygon(3%_0,97%_0,100%_100%,0_100%)] ${roofTiles}`} />
      <div aria-hidden className="h-2 rounded-sm bg-[#8f3a1c]" />

      {floors.map((floor, i) => {
        const upper = i < floors.length - 1
        // ตามผังจริง: ชั้นล่างเรียงห้องจากขวาไปซ้าย ชั้นบนซ้ายไปขวา
        const onFloor = rooms.filter(r => r.floor === floor)
        if (!upper) onFloor.reverse()
        return (
          <div key={floor ?? 'none'} className="mx-1.5 bg-[#f8ddb8] sm:mx-3">
            <ul aria-label={floor != null ? `ชั้น ${floor}` : 'ไม่ระบุชั้น'} className="grid grid-cols-2 lg:grid-cols-4">
              {onFloor.map(room => <Bay key={room.id} room={room} arched={upper} />)}
            </ul>
            {upper ? (
              // ระเบียงไม้และพื้นชั้นบน
              <div aria-hidden className="-mx-1.5 sm:-mx-3">
                <div className="h-1.5 rounded-full bg-[#d9661f]" />
                <div className={`h-6 ${balusters} bg-[#e9a15f]`} />
                <div className="flex h-7 items-center justify-center bg-[#e0702b] text-xs font-bold text-white">
                  ชั้น {floor}
                </div>
              </div>
            ) : null}
          </div>
        )
      })}

      {/* กำแพงบล็อกช่องลม ต้นไม้ และพื้นหน้าหอ */}
      <div aria-hidden className="relative">
        <div className={`h-10 border-t-4 border-[#d8cfc2] ${breezeBlocks}`} />
        <div className="h-2.5 rounded-b-lg bg-[#cfc6ba]" />
        <Tree className="absolute -left-3 bottom-1 h-24 sm:-left-5 sm:h-32" />
        <Tree className="absolute -right-3 bottom-1 h-20 -scale-x-100 sm:-right-5 sm:h-28" />
      </div>
      <p className="mt-2 text-center text-xs font-bold text-[#8f4009]">
        {floors.at(-1) != null ? `ชั้น ${floors.at(-1)} · ` : ''}หอพักมาลี ลิฟวิ่ง
      </p>
      <Legend />
    </div>
  )
}

function Legend() {
  const item = 'flex items-center gap-2'
  return (
    <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-3 border-t border-lp-line pt-4 text-xs">
      <li className={item}><span aria-hidden><RoomWindow people={1} shirt={1} className="w-6" /></span> มีผู้เช่า</li>
      <li className={item}><span aria-hidden><RoomWindow people={0} shirt={0} className="w-6" /></span> ว่าง</li>
      {(['nobill', 'unpaid', 'overdue', 'paid'] as const).map(state => (
        <li key={state} className={item}>
          <span aria-hidden className="relative inline-block origin-center scale-75 rounded-sm bg-[#7d8c99] p-1">
            <BillSlip state={state} />
          </span>
          {stateLabel[state]}
        </li>
      ))}
      <li className={item}><span aria-hidden><MeterBox needed /></span> รอจดมิเตอร์</li>
      <li className={item}><span aria-hidden><MeterBox needed={false} /></span> จดแล้ว</li>
    </ul>
  )
}

function Bay({ room, arched }: { room: RoomTile; arched: boolean }) {
  const occupied = room.tenants.length > 0
  const vacant = !occupied && room.state !== 'maintenance'
  const occupant = room.tenants[0]
  const name = occupant ? `${occupant}${room.tenants.length > 1 ? ` +${room.tenants.length - 1}` : ''}` : null
  // ห้องซ่อมบำรุงหรือห้องว่างไม่มีบิลให้ติดตาม
  const slip = occupied && room.state !== 'maintenance' && room.state !== 'vacant' ? room.state : null
  const amount = room.amount != null && room.state !== 'paid' ? `฿${room.amount.toLocaleString('th-TH')}` : null

  const summary = [
    `ห้อง ${room.number}`,
    name ?? `ว่าง ค่าเช่า ฿${room.rent.toLocaleString('th-TH')}/เดือน`,
    room.state !== 'vacant' ? stateLabel[room.state] : null,
    amount,
    occupied ? (room.needsMeter ? 'รอจดมิเตอร์' : 'จดมิเตอร์แล้ว') : null,
  ].filter(Boolean).join(' · ')

  return (
    <li className="border-x-[3px] border-[#d9661f]">
      <Link href={`/admin/rooms/${room.id}`} title={summary} className="group flex h-full flex-col px-1.5 pt-1.5 sm:px-2.5">
        <span className="sr-only">{summary}</span>
        <span
          aria-hidden
          className={`flex flex-col items-center justify-end bg-[#eeb782] pt-3 transition-colors group-hover:bg-[#f2c393] ${arched ? 'rounded-t-[50%_3.5rem] border-t-[5px] border-[#d9661f]' : 'mt-2 rounded-t-md'}`}
        >
          {/* ป้ายเลขห้องเหนือประตู */}
          <span className="mb-1.5 rounded-md bg-lp-ink px-2.5 py-0.5 text-sm font-bold text-white">ห้อง {room.number}</span>

          <span className="flex w-full items-end justify-center gap-1.5 sm:gap-2.5">
            <span className="mb-12 flex w-7 justify-center">{occupied && <MeterBox needed={room.needsMeter} />}</span>

            {/* ประตู: ห้องว่างจะแง้มเปิดเมื่อเอาเมาส์ชี้ */}
            <span className="relative h-24 w-14 [perspective:240px]">
              <span className={`absolute inset-0 rounded-t-md ${vacant ? 'bg-[#ffe3a8]' : 'bg-[#5c6b78]'}`} />
              <span
                className={`absolute inset-0 origin-left rounded-t-md border-2 border-[#5c6b78] bg-[#7d8c99] transition-transform duration-500 ease-out motion-reduce:transition-none ${
                  vacant ? 'group-hover:[transform:rotateY(-58deg)] group-focus-visible:[transform:rotateY(-58deg)]' : ''
                }`}
              >
                {slip && <BillSlip state={slip} className="absolute left-1/2 top-3 -translate-x-1/2" />}
                {room.state === 'maintenance' && (
                  <span className="absolute left-1/2 top-3 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-[#31508f] text-white">
                    <Wrench size={17} />
                  </span>
                )}
                <span className="absolute right-1.5 top-14 size-2 rounded-full bg-[#ffd27a]" />
              </span>
            </span>

            <RoomWindow people={room.tenants.length} shirt={Number(room.number) || 0} className="mb-6 h-[3.25rem] w-11 shrink-0" />
          </span>
        </span>

        {/* ชื่อผู้เช่าเขียนบนผนังใต้ประตู */}
        <span aria-hidden className="block border-t-4 border-[#c98a55] pb-2 pt-1.5 text-center">
          <span className="block truncate text-sm font-bold text-lp-ink">{name ?? 'ว่าง'}</span>
          <span className={`block h-4 text-xs font-bold ${room.state === 'overdue' ? 'text-[#b02222]' : 'text-[#8f4009]'}`}>
            {name ? amount : `฿${room.rent.toLocaleString('th-TH')}/เดือน`}
          </span>
        </span>
      </Link>
    </li>
  )
}

function Tree({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 60 100" className={`pointer-events-none ${className}`}>
      <path d="M30 100 C28 78 32 64 28 48 M29 72 L42 56" fill="none" stroke="#8a5a34" strokeWidth="5" strokeLinecap="round" />
      <g fill="#6f9a2e">
        <circle cx="28" cy="36" r="17" />
        <circle cx="17" cy="50" r="12" />
        <circle cx="45" cy="52" r="11" />
      </g>
      <g fill="#a8c43c">
        <circle cx="34" cy="24" r="11" />
        <circle cx="15" cy="42" r="7" />
        <circle cx="46" cy="47" r="6" />
      </g>
    </svg>
  )
}
