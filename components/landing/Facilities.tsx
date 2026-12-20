import Image from 'next/image'
import commonImage from '@/public/images/placeholder-room-common.webp'
import { maliving } from '@/lib/maliving-config'
import NeighborhoodMap from './NeighborhoodMap'
import Parallax from './Parallax'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const facts = [
  { value: `${maliving.roomCount} ห้อง`, label: 'ดูแลใกล้ชิดแบบหอขนาดเล็ก' },
  { value: `${maliving.floorCount} ชั้น`, label: 'เลือกชั้นได้ตามงบ' },
  { value: 'Line OA', label: 'เช็คยอดบิลจากมือถือ' },
]

export default function Facilities() {
  return (
    <section id="facilities" aria-labelledby="facilities-title" className="px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading id="facilities-title" pill="SPACES & FACILITIES" title="พื้นที่อยู่สบาย บรรยากาศร่มรื่น">
            หอพัก 2 ชั้น เป็นส่วนตัว พร้อมระบบจัดการที่ช่วยให้เรื่องบิลและงานซ่อมเป็นเรื่องง่าย
          </SectionHeading>
        </Reveal>

        <Reveal className="mt-8">
          <figure className="relative h-72 overflow-hidden rounded-3xl border border-lp-line shadow-lp sm:h-96">
            <Parallax className="absolute inset-0">
              <Image
                src={commonImage}
                alt="ภาพตัวอย่างชั่วคราวของพื้นที่ส่วนกลาง"
                placeholder="blur"
                sizes="(min-width: 1152px) 1120px, 100vw"
                className="lp-drift h-full w-full scale-125 object-cover [--depth-scroll:40px]"
              />
            </Parallax>
            <figcaption className="absolute bottom-4 left-4 rounded-xl bg-white px-4 py-2 text-sm font-medium text-lp-ink">
              TODO: รูปจริงของพื้นที่ส่วนกลาง
            </figcaption>
          </figure>
        </Reveal>

        <Reveal className="mt-4">
          <ul className="grid gap-4 sm:grid-cols-3">
            {facts.map((f) => (
              <li key={f.value} className="rounded-2xl border border-lp-line bg-white p-5">
                <p className="text-xl font-bold text-lp-ink">{f.value}</p>
                <p className="text-sm">{f.label}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="สิ่งอำนวยความสะดวก">
            {maliving.amenities.map((a) => (
              <li key={a} className="rounded-full border border-lp-line bg-white px-3 py-1 text-sm">{a}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-10">
          <h3 className="mb-3 text-xl font-bold text-lp-ink">ทำเลใกล้ตลาดและเซเว่น</h3>
          <NeighborhoodMap />
        </Reveal>
      </div>
    </section>
  )
}
