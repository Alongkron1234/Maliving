'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { notoSansThai } from '@/components/landing/font'
import RoomForm, { type RoomValues } from '@/components/admin/RoomForm'

export default function NewRoomPage() {
  const router = useRouter()

  async function add(values: RoomValues) {
    const supabase = createClient()
    // @ts-expect-error supabase-ssr@0.12 doesn't propagate Database generic to insert()
    const { error } = await supabase.from('rooms').insert(values)

    if (error) {
      const { message } = error as { message: string }
      return message.includes('unique') ? `ห้อง "${values.room_number}" มีอยู่แล้ว` : message
    }

    router.push('/admin/rooms')
    router.refresh()
    return null
  }

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-4xl p-5 sm:p-8`}>
      <Link href="/admin/rooms" className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong">
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้าห้องพัก
      </Link>
      <h1 className="text-3xl font-bold text-lp-ink">เพิ่มห้องใหม่</h1>
      <p className="mb-6 mt-1 text-sm">กรอกรายละเอียดเพื่อเพิ่มห้องใหม่เข้าระบบ</p>

      <RoomForm
        initial={{ room_number: '', floor: null, rent_price: null, status: 'available' }}
        statuses={['available', 'maintenance']}
        cancelHref="/admin/rooms"
        submitLabel="เพิ่มห้อง"
        busyLabel="กำลังเพิ่ม…"
        onSubmit={add}
      />
    </div>
  )
}
