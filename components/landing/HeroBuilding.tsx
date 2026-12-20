'use client'

import { X } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'
import { baht, maliving } from '@/lib/maliving-config'
import heroImage from '@/public/images/maliving-hero.webp'
import { ROOMS_BY_FLOOR } from './rooms3d'

// three.js โหลดทีหลังเนื้อหาหน้าเว็บ
const Building3D = dynamic(() => import('./Building3D'), { ssr: false })

export default function HeroBuilding() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [room, setRoom] = useState<number | null>(null)
  const onReady = useCallback(() => setStatus('ready'), [])
  const onFail = useCallback(() => setStatus('failed'), [])

  useEffect(() => {
    if (room === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setRoom(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [room])

  const info = maliving.floors.find(f => ROOMS_BY_FLOOR[f.floor]?.includes(room ?? 0))

  return (
    <div className="relative -mx-3 aspect-[4/3] sm:aspect-[5/4] lg:-mx-6">
      {status === 'loading' && (
        <p role="status" className="absolute inset-0 grid animate-pulse place-items-center text-sm">กำลังโหลดโมเดลตึก…</p>
      )}
      {status === 'failed' && (
        <Image
          src={heroImage}
          alt="ภาพวาดอาคารหอพักมาลี ลิฟวิ่ง 2 ชั้นสีส้ม มีต้นไม้ด้านหน้า"
          fill
          sizes="(min-width: 1024px) 600px, 100vw"
          className="rounded-3xl object-cover"
        />
      )}
      {status !== 'failed' && <Building3D room={room} onRoom={setRoom} onReady={onReady} onFail={onFail} />}

      {status === 'ready' && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-fit rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-lp-ink">
          ลากเพื่อหมุน · กดเลขห้อง
        </p>
      )}

      {info && (
        <aside aria-label="ข้อมูลห้องพัก" className="absolute inset-x-3 bottom-3 z-20 rounded-2xl border border-lp-line bg-white p-4 shadow-lp sm:left-auto sm:w-64">
          <button type="button" onClick={() => setRoom(null)} aria-label="ปิดข้อมูลห้อง" className="absolute right-2 top-2 grid size-8 cursor-pointer place-items-center">
            <X size={16} aria-hidden />
          </button>
          <p className="font-bold text-lp-ink">ห้อง {room}</p>
          <p className="text-sm">ชั้น {info.floor} · ค่าเช่า {baht(info.price)} ต่อเดือน</p>
          <a href="#rooms" className="text-sm font-bold text-lp-orange-strong underline">ดูรายละเอียดห้องพัก</a>
        </aside>
      )}
    </div>
  )
}
