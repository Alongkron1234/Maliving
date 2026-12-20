import { notoSansThai } from '@/components/landing/font'

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${notoSansThai.variable} lp-root min-h-screen`}>{children}</div>
}
