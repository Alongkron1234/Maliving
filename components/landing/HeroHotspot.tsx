'use client'

import { Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { baht, maliving } from '@/lib/maliving-config'

export default function HeroHotspot() {
  const [open, setOpen] = useState(false)
  const [floor, setFloor] = useState(1)
  const trigger = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      {/* ตำแหน่งบนตัวอาคาร: ชั้น 1 ล่าง / ชั้น 2 บน */}
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="lp-room-info"
        onClick={() => setOpen((v) => !v)}
        className={`absolute left-[68%] z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-3 text-xs font-bold text-lp-ink shadow-lp transition-[top] ${floor === 1 ? 'top-[58%]' : 'top-[26%]'}`}
      >
        <span className="grid size-7 place-items-center rounded-full bg-lp-orange-strong text-white">
          <Plus size={16} aria-hidden />
        </span>
        ดูข้อมูลห้อง
      </button>

      <div role="group" aria-label="เลือกชั้น" className="absolute left-3 top-3 z-10 flex gap-1 rounded-full bg-white p-1 shadow-lp">
        {maliving.floors.map((f) => (
          <button
            key={f.floor}
            type="button"
            aria-pressed={floor === f.floor}
            onClick={() => setFloor(f.floor)}
            className="rounded-full px-3 py-1 text-xs font-bold text-lp-ink aria-pressed:bg-lp-orange-strong aria-pressed:text-white"
          >
            ชั้น {f.floor}
          </button>
        ))}
      </div>

      <aside
        id="lp-room-info"
        hidden={!open}
        aria-label="ข้อมูลห้องพัก"
        className="absolute inset-x-3 bottom-3 z-20 rounded-2xl border border-lp-line bg-white p-4 shadow-lp sm:left-auto sm:w-64"
      >
        <button type="button" onClick={close} aria-label="ปิดข้อมูลห้อง" className="absolute right-2 top-2 grid size-8 place-items-center">
          <X size={16} aria-hidden />
        </button>
        <p className="font-bold text-lp-ink">ข้อมูลห้องพัก</p>
        <p className="text-sm">
          ทั้งหมด {maliving.roomCount} ห้อง • {maliving.floorCount} ชั้น
        </p>
        <dl className="mt-2 text-sm">
          {maliving.floors.map((f) => (
            <div key={f.floor} className="flex justify-between border-t border-lp-line py-1.5">
              <dt>ชั้น {f.floor}</dt>
              <dd className="font-bold text-lp-ink">{baht(f.price)}</dd>
            </div>
          ))}
        </dl>
        <a href="#rooms" onClick={() => setOpen(false)} className="text-sm font-bold text-lp-orange-strong underline">
          ไปที่ห้องพัก
        </a>
      </aside>
    </>
  )
}
