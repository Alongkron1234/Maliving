import { BedDouble, Receipt, Wrench } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import heroImage from '@/public/images/maliving-hero.webp'
import { baht, maliving } from '@/lib/maliving-config'
import HeroHotspot from './HeroHotspot'
import Parallax from './Parallax'
import Reveal from './Reveal'

const [floor1, floor2] = maliving.floors

const features = [
  {
    icon: BedDouble,
    title: 'ห้องพัก 2 ชั้น สะอาด ปลอดภัย',
    text: `ชั้น 1 ราคา ${baht(floor1.price)} / ชั้น 2 ราคา ${baht(floor2.price)}`,
  },
  {
    icon: Receipt,
    title: 'เช็คบิลผ่าน Line OA',
    text: 'แจ้งเตือนยอดค้างชำระอัตโนมัติทุกเดือน สะดวก รวดเร็ว ตรวจสอบได้ทุกที่',
  },
  {
    icon: Wrench,
    title: 'แจ้งซ่อมออนไลน์',
    text: 'ติดตามสถานะงานซ่อมได้แบบเรียลไทม์ หมดกังวลเรื่องการติดต่อประสานงาน',
  },
]

export default function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="overflow-hidden px-4 py-10 sm:py-16">
      <Parallax className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[5fr_6fr]">
        <div>
          <p className="inline-block rounded-full bg-lp-peach px-4 py-1.5 text-xs font-bold text-lp-orange-strong">
            {maliving.badge}
          </p>
          <h1 id="hero-title" className="mt-5 text-4xl font-bold leading-tight text-lp-ink sm:text-5xl">
            อยู่สบาย อบอุ่นใจ เหมือนอยู่บ้านที่ <span className="text-lp-orange-text">{maliving.name}</span>
          </h1>
          <p className="mt-5 max-w-lg leading-relaxed">
            หอพัก 2 ชั้น บรรยากาศร่มรื่นเป็นส่วนตัว พร้อมระบบจัดการทันสมัย เช็คบิลค่าน้ำ-ไฟ
            และแจ้งซ่อมออนไลน์ได้ทันทีผ่าน Line OA
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#rooms" className="rounded-lg bg-lp-orange-strong px-6 py-3 text-center font-bold text-white hover:bg-lp-ink">
              ดูรายละเอียดห้องพัก
            </a>
            <Link href="/login" className="rounded-lg border border-lp-line bg-white px-6 py-3 text-center font-bold text-lp-ink hover:border-lp-orange-strong">
              เข้าสู่ระบบผู้เช่า / แอดมิน
            </Link>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden className="lp-drift absolute -right-10 -top-10 size-56 rounded-full bg-lp-peach [--depth-scroll:80px] [--depth-x:18px] [--depth-y:14px]" />
          <div aria-hidden className="lp-drift absolute -bottom-12 -left-10 size-40 rounded-full bg-lp-peach [--depth-scroll:-60px] [--depth-x:-14px] [--depth-y:-10px]" />
          <div className="lp-drift relative [--depth-scroll:24px] [--depth-x:6px] [--depth-y:4px]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp sm:aspect-[16/10]">
              <Image
                src={heroImage}
                alt="ภาพวาดอาคารหอพักมาลี ลิฟวิ่ง 2 ชั้นสีส้ม มีต้นไม้ด้านหน้า"
                fill
                preload
                fetchPriority="high"
                placeholder="blur"
                sizes="(min-width: 1024px) 600px, 100vw"
                className="object-cover"
              />
              <HeroHotspot />
            </div>
            <p className="relative z-10 mx-auto -mt-4 w-fit rounded-full border border-lp-line bg-white px-4 py-2 text-center text-xs font-bold text-lp-ink shadow-lp">
              {maliving.roomCount} ห้องพัก • {maliving.floorCount} ชั้น • พร้อม Line OA
            </p>
          </div>
        </div>
      </Parallax>

      <Reveal className="relative mx-auto mt-12 max-w-6xl">
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className="rounded-2xl border border-lp-line bg-white p-6 shadow-lp">
              <span className="grid size-11 place-items-center rounded-xl bg-lp-peach text-lp-orange-strong">
                <f.icon size={22} aria-hidden />
              </span>
              <h2 className="mt-4 font-bold text-lp-ink">{f.title}</h2>
              <p className="mt-1 text-sm leading-relaxed">{f.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
