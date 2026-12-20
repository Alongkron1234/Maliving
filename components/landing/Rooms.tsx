import { maliving } from '@/lib/maliving-config'
import Lightbox from './Lightbox'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function Rooms() {
  return (
    <section id="rooms" aria-labelledby="rooms-title" className="px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading id="rooms-title" pill="ROOMS" title="ห้องพัก">
            ทั้งหมด {maliving.roomCount} ห้อง {maliving.floorCount} ชั้น ราคาแยกตามชั้น
          </SectionHeading>
        </Reveal>
        <Reveal className="mt-8">
          <Lightbox />
        </Reveal>
        <Reveal className="mt-6">
          <h3 className="font-bold text-lp-ink">กฎระเบียบหอพัก</h3>
          <ul className="list-disc pl-5 text-sm">
            {maliving.houseRules.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
