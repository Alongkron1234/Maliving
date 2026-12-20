'use client'

// รายการผู้เช่า ค้นหาได้ทันทีในเบราว์เซอร์
import { useState } from 'react'
import Link from 'next/link'
import { Calendar, ChevronRight, MessageCircle, Phone, Plus, Search, UserRound } from 'lucide-react'
import { RoomWindow, roofTiles } from '@/components/admin/Building'

export type TenantCard = {
  id: string
  name: string | null
  phone: string | null
  room: string | null
  floor: number | null
  moveIn: string
  stayed: string
  line: boolean
}

export default function TenantsBoard({ tenants }: { tenants: TenantCard[] }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const visible = tenants.filter(t =>
    !needle || [t.name, t.phone, t.room].some(value => value?.toLowerCase().includes(needle))
  )

  if (tenants.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-lp-orange/40 bg-white p-16 text-center">
        <UserRound size={40} aria-hidden className="mx-auto mb-3 text-lp-orange" />
        <p className="font-semibold text-lp-ink">ยังไม่มีผู้เช่า</p>
        <Link href="/admin/tenants/new" className="mt-3 inline-block text-sm font-semibold text-lp-orange-strong underline underline-offset-4">
          เพิ่มผู้เช่าคนแรก
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="relative mb-6 max-w-sm">
        <Search size={15} aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label="ค้นหาผู้เช่า"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="ค้นหาชื่อ เบอร์โทร หรือเลขห้อง..."
          className="h-10 w-full rounded-full border border-lp-line bg-white pl-9 pr-4 text-sm text-lp-ink outline-none transition-all placeholder:text-lp-body/70 focus:border-lp-orange focus:ring-4 focus:ring-lp-peach"
        />
      </div>

      {visible.length === 0 && <p role="status" className="py-10 text-center text-sm">ไม่พบผู้เช่าที่ตรงกับคำค้น</p>}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((t, index) => (
          <li
            key={t.id}
            className="lp-rise group relative flex flex-col overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgb(22_33_58/0.14)]"
            style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
          >
            <Link href={`/admin/tenants/${t.id}`} aria-label={`ดูข้อมูล ${t.name ?? 'ผู้เช่า'}`} className="absolute inset-0 z-0 rounded-3xl" />

            {/* หน้าต่างห้องของผู้เช่า */}
            <div aria-hidden className="pointer-events-none relative z-10 bg-[#f8ddb8] pb-0">
              <div className={`h-3 ${roofTiles}`} />
              <div className="flex items-end justify-center px-4 pt-4">
                <RoomWindow people={1} shirt={Number(t.room) || 0} className="h-24 w-20" />
              </div>
              <div className="mt-2 h-2 bg-[#d9661f]" />
              <span className="absolute right-3 top-6 rounded-md bg-lp-ink px-2.5 py-0.5 text-sm font-bold text-white transition-transform duration-300 group-hover:rotate-6">
                {t.room ? `ห้อง ${t.room}` : 'ไม่มีห้อง'}
              </span>
            </div>

            <div className="pointer-events-none relative z-10 flex flex-1 flex-col gap-3 p-4">
              <div>
                <p className="truncate text-lg font-bold text-lp-ink">{t.name ?? '—'}</p>
                {t.phone ? (
                  <a href={`tel:${t.phone}`} className="pointer-events-auto inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:text-lp-orange-strong hover:underline">
                    <Phone size={13} aria-hidden /> {t.phone}
                  </a>
                ) : (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#b02222]"><Phone size={13} aria-hidden /> ไม่มีเบอร์โทร</p>
                )}
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-lp-bg p-3">
                <Calendar size={16} aria-hidden className="shrink-0 text-lp-orange-strong" />
                <p className="text-sm">
                  <span className="block font-semibold text-lp-ink">{t.stayed}</span>
                  <span className="block text-xs">เข้าพัก {t.moveIn}</span>
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${t.line ? 'bg-[#dcefe3] text-[#1f6b47]' : 'bg-lp-bg'}`}>
                  <MessageCircle size={12} aria-hidden /> {t.line ? 'เชื่อม Line แล้ว' : 'ยังไม่เชื่อม Line'}
                </span>
                <ChevronRight size={18} aria-hidden className="text-lp-orange-strong transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </li>
        ))}

        {!needle && (
          <li>
            <Link href="/admin/tenants/new" className="group flex h-full min-h-52 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-lp-orange/50 p-8 text-center transition-colors hover:border-lp-orange hover:bg-lp-peach/40">
              <span className="grid size-12 place-items-center rounded-full bg-lp-peach text-lp-orange-strong transition-transform duration-300 group-hover:rotate-90">
                <Plus size={24} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-lp-ink">เพิ่มผู้เช่า</span>
                <span className="block text-xs">ลงทะเบียนผู้เช่าใหม่</span>
              </span>
            </Link>
          </li>
        )}
      </ul>
    </>
  )
}
