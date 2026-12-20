'use client'

import { Bot, Camera, ReceiptText, Zap } from 'lucide-react'
import { useState } from 'react'

const tabs = [
  {
    id: 'tenant',
    label: 'ผู้เช่า',
    title: 'ทุกอย่างของห้องคุณในที่เดียว',
    text: 'ดูบิลของตัวเอง พิมพ์หรือดาวน์โหลดใบเสร็จ แจ้งซ่อม และอ่านประกาศจากหอพัก',
    mockTitle: 'ใบแจ้งค่าเช่า',
    rows: [['ค่าห้อง', '฿1,500'], ['ค่าไฟ', '฿320'], ['ค่าน้ำ', '฿90'], ['รวม', '฿1,910']],
    badge: 'รอชำระ',
  },
  {
    id: 'admin',
    label: 'แอดมิน',
    title: 'งานหอที่เคยจุกจิก เสร็จในไม่กี่คลิก',
    text: 'ให้ AI ช่วยงานซ้ำๆ แล้วแอดมินเป็นคนตรวจและกดยืนยัน',
    features: [
      { icon: Camera, title: 'AI อ่านมิเตอร์จากรูป', text: 'ถ่ายรูปใบจด ระบบกรอกเลขให้ ตรวจแล้วกดบันทึก' },
      { icon: Bot, title: 'สั่งงานด้วยภาษาไทย', text: 'พิมพ์คุยกับผู้ช่วย AI ได้ และถามยืนยันก่อนแก้ข้อมูล' },
      { icon: Zap, title: 'ออกบิลทั้งเดือนครั้งเดียว', text: 'คิดค่าน้ำ-ไฟจากเลขมิเตอร์ให้อัตโนมัติ' },
      { icon: ReceiptText, title: 'ตรวจสลิปแล้วอนุมัติ', text: 'ดูสลิปของผู้เช่า แล้วกดอนุมัติหรือปฏิเสธ' },
    ],
  },
  {
    id: 'line',
    label: 'Line OA',
    title: 'เช็คยอดค้างชำระได้จาก Line',
    text: 'พิมพ์เบอร์โทรที่ลงทะเบียนไว้ ระบบจะตอบยอดค้างชำระรวมของบิลที่ยังไม่จ่าย',
    mockTitle: 'แชท Maliving',
    rows: [['คุณ', '08x-xxx-xxxx'], ['Maliving', 'ยอดค้างชำระรวม ฿1,910']],
    badge: 'ตอบกลับอัตโนมัติ',
  },
]

export default function FeatureTabs() {
  const [active, setActive] = useState(0)
  const tab = tabs[active]

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = tabs.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setActive(next)
    document.getElementById(`lp-tab-${tabs[next].id}`)?.focus()
  }

  return (
    <div>
      <div role="tablist" aria-label="ความสามารถของระบบ" className="flex gap-2">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            id={`lp-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="lp-tabpanel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKeyDown}
            className="rounded-full border border-lp-line bg-white px-5 py-2 text-sm font-bold text-lp-ink aria-selected:border-lp-orange-strong aria-selected:bg-lp-orange-strong aria-selected:text-white"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        id="lp-tabpanel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`lp-tab-${tab.id}`}
        className={`mt-4 grid gap-8 rounded-3xl border border-lp-line bg-lp-bg p-6 md:min-h-80 md:p-10 ${tab.features ? 'content-center' : 'md:grid-cols-2 md:items-center'}`}
      >
        <div className={tab.features ? 'text-center' : undefined}>
          <h3 className="text-2xl font-bold text-lp-ink">{tab.title}</h3>
          <p className="mt-3 leading-relaxed">{tab.text}</p>
        </div>
        {tab.features ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tab.features.map((f) => (
              <li key={f.title} className="rounded-2xl border border-lp-line bg-white p-4 shadow-lp">
                <span className="grid size-10 place-items-center rounded-xl bg-lp-peach text-lp-orange-strong">
                  <f.icon size={20} aria-hidden />
                </span>
                <h4 className="mt-3 text-sm font-bold text-lp-ink">{f.title}</h4>
                <p className="mt-1 text-sm leading-relaxed">{f.text}</p>
              </li>
            ))}
          </ul>
        ) : (
        <div className="rounded-2xl border border-lp-line bg-white p-5 shadow-lp">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-lp-ink">{tab.mockTitle}</p>
            <span className="rounded-full bg-lp-peach px-3 py-1 text-xs font-bold text-lp-orange-strong">{tab.badge}</span>
          </div>
          <dl className="mt-3 text-sm">
            {tab.rows?.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-lp-line py-2">
                <dt>{k}</dt>
                <dd className="text-right font-medium text-lp-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs">ตัวอย่างหน้าจอ • ข้อมูลสมมติ</p>
        </div>
        )}
      </div>
    </div>
  )
}
