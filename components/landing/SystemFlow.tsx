import { ArrowLeftRight, MessageCircle, ShieldCheck, User } from 'lucide-react'
import FeatureTabs from './FeatureTabs'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const nodes = [
  { icon: User, title: 'ผู้เช่า', text: 'ดูบิล แจ้งซ่อม และอ่านประกาศ' },
  { icon: MessageCircle, title: 'Line OA', text: 'พิมพ์เบอร์โทรเพื่อเช็คยอดค้างชำระ' },
  { icon: ShieldCheck, title: 'แอดมิน', text: 'ออกบิล บันทึกชำระ และติดตามงานซ่อม' },
]

export default function SystemFlow() {
  return (
    <section id="system" aria-labelledby="system-title" className="bg-white px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading id="system-title" pill="ระบบจัดการ" title="ผู้เช่าและแอดมินเชื่อมถึงกัน">
            ข้อมูลบิลและงานซ่อมอยู่ในระบบเดียว ผู้เช่าเช็คยอดได้จาก Line และจัดการเรื่องอื่นผ่านเว็บ
          </SectionHeading>
        </Reveal>

        <Reveal className="mt-10">
          <ol className="flex flex-col items-center gap-3 md:flex-row md:items-stretch">
            {nodes.map((n, i) => (
              <li key={n.title} className="flex w-full flex-col items-center gap-3 md:flex-1 md:flex-row">
                {i > 0 && <ArrowLeftRight aria-hidden className="shrink-0 rotate-90 text-lp-orange md:rotate-0" />}
                <div className="h-full w-full rounded-2xl border border-lp-line bg-lp-bg p-6 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-lp-peach text-lp-orange-strong">
                    <n.icon size={22} aria-hidden />
                  </span>
                  <h3 className="mt-3 font-bold text-lp-ink">{n.title}</h3>
                  <p className="text-sm">{n.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-12">
          <FeatureTabs />
        </Reveal>
      </div>
    </section>
  )
}
