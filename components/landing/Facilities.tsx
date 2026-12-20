import { DoorOpen, Layers, MessageCircle, ShoppingBasket, Store } from 'lucide-react'
import Image from 'next/image'
import buildingImage from '@/public/images/maliving-hero.webp'
import { maliving } from '@/lib/maliving-config'
import NeighborhoodMap from './NeighborhoodMap'
import Parallax from './Parallax'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const facts = [
  { icon: DoorOpen, value: `${maliving.roomCount} ห้อง`, label: 'ดูแลใกล้ชิดแบบหอขนาดเล็ก', tint: 'bg-[#fff1e3]', chip: 'bg-lp-orange-strong' },
  { icon: Layers, value: `${maliving.floorCount} ชั้น`, label: 'เลือกชั้นได้ตามงบ', tint: 'bg-[#eaf3fb]', chip: 'bg-[#3567a8]' },
  { icon: MessageCircle, value: 'Line OA', label: 'เช็คยอดบิลจากมือถือ', tint: 'bg-[#e6f4ea]', chip: 'bg-[#2f7d5b]' },
]
const amenityIcons = [ShoppingBasket, Store]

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
          <figure className="relative h-72 overflow-hidden rounded-3xl border border-lp-line shadow-lp sm:h-[27rem]">
            <Parallax className="absolute inset-0">
              <Image
                src={buildingImage}
                alt="ภาพวาดหน้าอาคารหอพักมาลี ลิฟวิ่ง มีต้นไม้และลานหน้าตึก"
                placeholder="blur"
                sizes="(min-width: 1152px) 1120px, 100vw"
                className="lp-drift h-full w-full scale-110 object-cover object-[50%_55%] [--depth-scroll:24px]"
              />
            </Parallax>
            <figcaption className="absolute bottom-4 left-4 rounded-xl bg-white px-4 py-2 text-sm font-medium text-lp-ink">
              ภาพวาดจากหน้าตึกจริง
            </figcaption>
          </figure>
        </Reveal>

        <Reveal className="mt-4">
          <ul className="lp-stagger grid gap-4 sm:grid-cols-3">
            {facts.map((f) => (
              <li key={f.value} className={`flex items-center gap-4 rounded-2xl p-5 transition-transform duration-300 motion-safe:hover:-translate-y-1 ${f.tint}`}>
                <span className={`grid size-12 shrink-0 place-items-center rounded-full text-white ${f.chip}`}>
                  <f.icon size={22} aria-hidden />
                </span>
                <div>
                  <p className="text-2xl font-bold text-lp-ink">{f.value}</p>
                  <p className="text-sm">{f.label}</p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="lp-stagger mt-4 flex flex-wrap gap-2" aria-label="สิ่งอำนวยความสะดวก">
            {maliving.amenities.map((a, i) => {
              const Icon = amenityIcons[i % amenityIcons.length]
              return (
                <li key={a} className="flex items-center gap-2 rounded-full border border-lp-line bg-white px-4 py-2 text-sm font-medium text-lp-ink">
                  <Icon size={16} aria-hidden className="text-lp-orange-strong" /> {a}
                </li>
              )
            })}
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
