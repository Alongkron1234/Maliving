import { ArrowLeftRight, MessageCircle, ShieldCheck, User } from 'lucide-react'
import FeatureTabs from './FeatureTabs'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

const nodes = [
  { icon: User, title: 'ผู้เช่า', text: 'ดูบิล แจ้งซ่อม และอ่านประกาศ', tint: 'bg-[#fff1e3]', chip: 'bg-lp-orange-strong' },
  { icon: MessageCircle, title: 'Line OA', text: 'พิมพ์เบอร์โทรเพื่อเช็คยอดค้างชำระ', tint: 'bg-[#e6f4ea]', chip: 'bg-[#2f7d5b]' },
  { icon: ShieldCheck, title: 'แอดมิน', text: 'ออกบิล บันทึกชำระ และติดตามงานซ่อม', tint: 'bg-[#eaf3fb]', chip: 'bg-[#3567a8]' },
]

export default function SystemFlow() {
  return (
    <section id="system" aria-labelledby="system-title" className="border-t border-lp-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <SectionHeading id="system-title" pill="ระบบจัดการ" title="ผู้เช่าและแอดมินเชื่อมถึงกัน">
            ข้อมูลบิลและงานซ่อมอยู่ในระบบเดียว ผู้เช่าเช็คยอดได้จาก Line และจัดการเรื่องอื่นผ่านเว็บ
          </SectionHeading>
        </Reveal>

        <Reveal className="mt-10">
          <ol className="lp-stagger flex flex-col items-center gap-3 md:flex-row md:items-stretch">
            {nodes.map((n, i) => (
              <li key={n.title} className="flex w-full flex-col items-center gap-3 md:flex-1 md:flex-row">
                {i > 0 && <ArrowLeftRight aria-hidden className="shrink-0 rotate-90 text-lp-orange md:rotate-0" />}
                <div className={`h-full w-full rounded-t-[3rem] rounded-b-2xl p-6 text-center transition-transform duration-300 motion-safe:hover:-translate-y-1.5 ${n.tint}`}>
                  <span className={`mx-auto grid size-14 place-items-center rounded-full text-white shadow-lp ${n.chip}`}>
                    <n.icon size={24} aria-hidden />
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
