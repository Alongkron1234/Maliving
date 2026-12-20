'use client'

// กรองและค้นหาในเบราว์เซอร์ (ข้อมูลมีครบอยู่แล้ว) — กดแล้วเปลี่ยนทันที ไม่ต้องรอเซิร์ฟเวอร์
import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { DoorOpen, Plus, Pencil, Zap, Droplet, Search } from 'lucide-react'
import type { Room, RoomStatus } from '@/lib/types/database'
import RoomFront from '@/components/admin/RoomFront'

export type RoomTenant = { move_in_date: string; full_name: string | null }

export default function RoomsBoard({
  rooms,
  tenantByRoom,
  readingsByRoom,
}: {
  rooms: Room[]
  tenantByRoom: Record<string, RoomTenant>
  readingsByRoom: Record<string, { electric?: number; water?: number }>
}) {
  const params = useSearchParams()
  const floor = params.get('floor')
  const statusFilter = params.get('status')
  const q = params.get('q') ?? ''

  // ช่องค้นหาเก็บค่าเอง (พิมพ์ภาษาไทยไม่สะดุด) และตามให้ทันเมื่อ URL เปลี่ยนจากที่อื่น
  const [text, setText] = useState(q)
  const [seenQ, setSeenQ] = useState(q)
  if (q !== seenQ) {
    setSeenQ(q)
    setText(q)
  }

  function setFilter(changes: Record<string, string | null>) {
    const next = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    const query = next.toString()
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }

  const floors = [...new Set(rooms.map(r => r.floor).filter((f): f is number => f != null))].sort((a, b) => a - b)
  const count = (status: RoomStatus) => rooms.filter(r => r.status === status).length
  const needle = text.trim().toLowerCase()
  const visible = rooms.filter(room =>
    (!floor || String(room.floor) === floor) &&
    (!statusFilter || room.status === statusFilter) &&
    (!needle || room.room_number.toLowerCase().includes(needle) || (tenantByRoom[room.id]?.full_name?.toLowerCase().includes(needle) ?? false))
  )
  const floorGroups = [...new Set(visible.map(r => r.floor))]
    .sort((a, b) => (a ?? 0) - (b ?? 0))
    .map(f => [f, visible.filter(r => r.floor === f)] as const)

  const statusTabs: [string | null, string][] = [
    [null, 'ทั้งหมด'],
    ['occupied', `มีผู้เช่า (${count('occupied')})`],
    ['available', `ห้องว่าง (${count('available')})`],
    ['maintenance', `แจ้งซ่อม (${count('maintenance')})`],
  ]

  return (
    <>
      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {floors.length > 0 && (
            <>
              <FilterButton active={!floor} onClick={() => setFilter({ floor: null })}>ทุกชั้น</FilterButton>
              {floors.map(f => (
                <FilterButton key={f} active={floor === String(f)} onClick={() => setFilter({ floor: String(f) })}>
                  ชั้น {f}
                </FilterButton>
              ))}
              <span className="mx-1 h-5 w-px bg-lp-line" />
            </>
          )}
          {statusTabs.map(([value, label]) => (
            <FilterButton key={label} active={statusFilter === value} onClick={() => setFilter({ status: value })}>
              {label}
            </FilterButton>
          ))}
        </div>
        <div className="relative max-w-xs flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lp-body" />
          <input
            type="search"
            aria-label="ค้นหาห้อง หรือชื่อผู้เช่า"
            value={text}
            onChange={e => {
              setText(e.target.value)
              setSeenQ(e.target.value)
              setFilter({ q: e.target.value })
            }}
            placeholder="ค้นหาห้อง หรือชื่อผู้เช่า..."
            className="h-10 w-full rounded-full border border-lp-line bg-white pl-9 pr-4 text-sm text-lp-ink outline-none transition-all placeholder:text-lp-body/70 focus:border-lp-orange focus:ring-4 focus:ring-lp-peach"
          />
        </div>
      </div>

      {/* Rooms grouped by floor */}
      {floorGroups.map(([floorNum, floorRooms]) => {
        const occupiedOnFloor = floorRooms.filter(r => r.status === 'occupied').length
        return (
          <div key={floorNum ?? 'none'} className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-lp-ink">
                {floorNum != null ? `ชั้น ${floorNum}` : 'ไม่ระบุชั้น'}
                <span className="ml-1.5 text-sm font-medium text-lp-body">· {floorRooms.length} ห้อง</span>
              </h2>
              <span className="text-sm">มีผู้เช่า {occupiedOnFloor}/{floorRooms.length}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {floorRooms.map((room, index) => {
                                return (
                  <RoomCard
                    key={room.id}
                    room={room}
                    tenant={tenantByRoom[room.id] ?? null}
                    readings={readingsByRoom[room.id]}
                    index={index}
                  />
                )
              })}
            </div>
          </div>
        )
      })}

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-lp-line bg-white py-14 text-center">
          <DoorOpen aria-hidden size={40} className="mx-auto text-lp-orange" />
          <p className="mt-3 text-sm">
            {floor || statusFilter || needle
              ? 'ไม่พบห้องที่ตรงกับเงื่อนไขที่เลือก'
              : 'ยังไม่มีห้องพัก กด "เพิ่มห้องพัก" เพื่อเริ่มต้น'}
          </p>
        </div>
      ) : (
        <Link
          href="/admin/rooms/new"
          className="group flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-lp-orange/50 p-6 text-center transition-colors hover:border-lp-orange hover:bg-lp-peach/40 sm:flex-row"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lp-peach text-lp-orange-strong transition-transform duration-300 group-hover:rotate-90">
            <Plus size={22} />
          </span>
          <span>
            <span className="block text-sm font-semibold text-lp-ink">เพิ่มห้องใหม่</span>
            <span className="block text-xs">ขยายจำนวนห้องพักในระบบ</span>
          </span>
        </Link>
      )}
    </>
  )
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium active:scale-95 ${
        active ? 'border-lp-orange bg-lp-peach text-lp-orange-strong' : 'border-lp-line bg-white text-lp-ink hover:border-lp-orange'
      }`}
    >
      {children}
    </button>
  )
}

function RoomCard({
  room,
  tenant,
  readings,
  index,
}: {
  room: { id: string; room_number: string; floor: number | null; rent_price: number; status: string }
  tenant: RoomTenant | null
  readings?: { electric?: number; water?: number }
  index: number
}) {
  const status = room.status as RoomStatus

  const name = tenant?.full_name
  const initials = name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'

  const checkInDate = tenant
    ? new Date(tenant.move_in_date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
    : null

  const hasElectric = readings?.electric != null
  const hasWater = readings?.water != null
  const meterReady = hasElectric && hasWater
  const vacant = status === 'available'

  return (
    <div
      className="lp-rise group relative flex flex-col overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgb(22_33_58/0.14)]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* Stretched link — makes whole card clickable */}
      <Link href={`/admin/rooms/${room.id}`} aria-label={`ดูห้อง ${room.room_number}`} className="absolute inset-0 z-0 rounded-3xl" />

      <div className="pointer-events-none relative z-10">
        <RoomFront number={room.room_number} floor={room.floor} status={status} people={tenant ? 1 : 0} />
      </div>

      <div className="pointer-events-none relative z-10 flex flex-1 flex-col gap-3 p-4">
        <p className="flex items-baseline justify-between">
          <span className="text-sm">{room.floor != null ? `ชั้น ${room.floor}` : 'ไม่ระบุชั้น'}</span>
          <span><b className="text-xl text-lp-ink">{room.rent_price.toLocaleString('th-TH')}</b> <span className="text-sm">฿/เดือน</span></span>
        </p>

        {status === 'occupied' && tenant && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-lp-bg p-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-lp-peach text-xs font-bold text-lp-orange-strong">{initials}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-lp-ink">{name ?? '—'}</p>
              <p className="text-xs">เข้าพักเมื่อ {checkInDate}</p>
            </div>
          </div>
        )}
        {vacant && <p className="rounded-2xl border border-dashed border-lp-line p-3 text-center text-sm">ยังไม่มีผู้เช่า พร้อมรับคนใหม่</p>}
        {status === 'maintenance' && <p className="rounded-2xl bg-[#e3e9f8] p-3 text-sm font-medium text-[#31508f]">อยู่ระหว่างซ่อมบำรุง</p>}

        {/* This month's meter status — only meaningful for occupied rooms */}
        {status === 'occupied' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${hasElectric ? 'bg-[#fdf0c8] text-[#855400]' : 'bg-lp-bg'}`}>
              <Zap size={12} aria-label="ไฟฟ้า" /> {hasElectric ? `${readings!.electric} หน่วย` : '—'}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${hasWater ? 'bg-[#e3e9f8] text-[#31508f]' : 'bg-lp-bg'}`}>
              <Droplet size={12} aria-label="น้ำ" /> {hasWater ? `${readings!.water} หน่วย` : '—'}
            </span>
            {!meterReady && <span className="ml-auto rounded-full bg-lp-peach px-2.5 py-1 font-semibold text-lp-orange-strong">รอมิเตอร์</span>}
          </div>
        )}

        <div className="pointer-events-auto mt-auto flex items-center gap-2">
          {vacant && (
            <Link href={`/admin/tenants/new?room=${room.id}`} className="flex-1 rounded-full bg-lp-orange-strong py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#8f4009]">
              มอบหมายผู้เช่า
            </Link>
          )}
          {status === 'maintenance' && (
            <Link href="/admin/maintenance" className="flex-1 rounded-full border border-lp-line py-2 text-center text-xs font-semibold text-[#31508f] transition-colors hover:bg-[#e3e9f8]">
              ดูรายการแจ้งซ่อม
            </Link>
          )}
          <Link
            href={`/admin/rooms/${room.id}/edit`}
            aria-label={`แก้ไขห้อง ${room.room_number}`}
            className="ml-auto grid size-9 shrink-0 place-items-center rounded-full border border-lp-line transition-colors hover:border-lp-orange hover:bg-lp-peach hover:text-lp-orange-strong"
          >
            <Pencil size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
