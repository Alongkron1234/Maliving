import type { Metadata } from 'next'
import Contact from '@/components/landing/Contact'
import Facilities from '@/components/landing/Facilities'
import Footer from '@/components/landing/Footer'
import Header from '@/components/landing/Header'
import Hero from '@/components/landing/Hero'
import Rooms from '@/components/landing/Rooms'
import SystemFlow from '@/components/landing/SystemFlow'
import heroImage from '@/public/images/maliving-hero.webp'

const title = 'Maliving หอพักมาลี ลิฟวิ่ง'
const description = 'หอพัก 2 ชั้น 8 ห้อง ชั้น 1 ราคา ฿1,500 ชั้น 2 ราคา ฿1,400 เช็คบิลผ่าน Line OA และแจ้งซ่อมออนไลน์'
// SITE_HOST ใช้ตอน deploy ที่อื่น (เช่น Cloud Run), บน Vercel ใช้ค่าที่ระบบใส่ให้
const host = process.env.SITE_HOST || process.env.VERCEL_PROJECT_PRODUCTION_URL

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title,
  description,
  openGraph: {
    title,
    description,
    locale: 'th_TH',
    type: 'website',
    images: [{ url: heroImage.src, width: heroImage.width, height: heroImage.height, alt: title }],
  },
}

export default function LandingPage() {
  return (
    <>
      <a href="#main" className="absolute left-4 top-0 z-50 -translate-y-full rounded-b-lg bg-lp-ink px-4 py-2 text-white focus:translate-y-0">
        ข้ามไปยังเนื้อหา
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Facilities />
        <SystemFlow />
        <Rooms />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
