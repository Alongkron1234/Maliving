import { notoSansThai } from '@/components/landing/font'
import AgentChat from './AgentChat'

export default function AgentPage() {
  return (
    <div className={`dash-root ${notoSansThai.variable} flex h-[calc(100vh-56px)] flex-col p-4 sm:p-6 lg:h-[calc(100dvh-66px)] lg:pt-2`}>
      <div className="mb-3 flex shrink-0 flex-wrap items-baseline gap-x-3">
        <h1 className="text-2xl font-bold text-lp-ink">ผู้ช่วย AI</h1>
        <p className="text-sm">สั่งงานหอพักด้วยการพิมพ์คุย ไม่ต้องกดหาเมนูเอง</p>
      </div>
      <div className="min-h-0 flex-1">
        <AgentChat />
      </div>
    </div>
  )
}
