'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import RoomForm, { type RoomValues } from '@/components/admin/RoomForm'
import type { Room } from '@/lib/types/database'

export default function RoomEditForm({ room, tenantCount }: { room: Room; tenantCount: number }) {
  const router = useRouter()

  async function save(values: RoomValues) {
    const supabase = createClient()
    // cast: supabase-ssr@0.12 doesn't propagate Database generic to write methods
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('rooms')
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', room.id)

    if (error) return error.message.includes('unique') ? `ห้อง "${values.room_number}" มีอยู่แล้ว` : (error.message as string)

    router.push(`/admin/rooms/${room.id}`)
    router.refresh()
    return null
  }

  return (
    <RoomForm
      initial={room}
      statuses={['available', 'occupied', 'maintenance']}
      lockedStatus={tenantCount > 0 ? 'available' : undefined}
      lockedReason={tenantCount > 0 ? 'สถานะ "ว่าง" ถูกล็อกไว้ ต้องย้ายผู้เช่าออกทั้งหมดก่อน' : undefined}
      people={tenantCount}
      cancelHref={`/admin/rooms/${room.id}`}
      submitLabel="บันทึกการเปลี่ยนแปลง"
      busyLabel="กำลังบันทึก…"
      onSubmit={save}
    />
  )
}
