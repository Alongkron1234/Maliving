'use client'

import { X } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'
import { useRef, useState } from 'react'
import room1 from '@/public/images/placeholder-room-1.webp'
import room2 from '@/public/images/placeholder-room-2.webp'
import { baht, maliving } from '@/lib/maliving-config'

// TODO: เปลี่ยนเป็นรูปห้องจริง
const images: StaticImageData[] = [room1, room2]

export default function Lightbox() {
  const [selected, setSelected] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const room = maliving.floors[selected]
  const caption = `ห้องพักชั้น ${room.floor} • ${baht(room.price)}`

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2">
        {maliving.floors.map((f, i) => (
          <li key={f.floor}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(e) => {
                opener.current = e.currentTarget
                setSelected(i)
                dialog.current?.showModal()
              }}
              className="group block w-full overflow-hidden rounded-3xl border border-lp-line bg-white text-left shadow-lp"
            >
              <Image
                src={images[i]}
                alt={`ภาพตัวอย่างชั่วคราว ห้องพักชั้น ${f.floor}`}
                placeholder="blur"
                sizes="(min-width: 640px) 50vw, 100vw"
                className="aspect-[3/2] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
              />
              <span className="relative flex items-center justify-between gap-3 bg-white p-5">
                <span>
                  <span className="block font-bold text-lp-ink">ห้องพักชั้น {f.floor}</span>
                  <span className="block text-sm">กดเพื่อดูรูปขนาดใหญ่</span>
                </span>
                <span className="text-2xl font-bold text-lp-orange-text">{baht(f.price)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* <dialog> + showModal: ล็อกโฟกัสและปิดด้วย Escape ให้ในตัว */}
      <dialog
        ref={dialog}
        aria-label={caption}
        onClose={() => opener.current?.focus()}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(56rem,94vw)] rounded-2xl bg-white p-0 backdrop:bg-black/70"
      >
        <div className="p-3">
          <div className="flex items-center justify-between gap-3 pb-2">
            <p className="font-bold text-lp-ink">{caption}</p>
            <button type="button" aria-label="ปิดรูปภาพ" onClick={() => dialog.current?.close()} className="grid size-10 place-items-center rounded-full border border-lp-line">
              <X size={18} aria-hidden />
            </button>
          </div>
          <Image src={images[selected]} alt={caption} sizes="94vw" className="max-h-[70svh] w-full rounded-xl object-contain" />
          <p className="pt-2 text-sm">TODO: รูปจริงและรายละเอียดห้อง</p>
        </div>
      </dialog>
    </>
  )
}
