'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Field, TenantPreview, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/TenantFormParts'

type RoomOption = {
  id: string
  room_number: string
  floor: number | null
}

export default function TenantNewForm({
  rooms,
  defaultRoomId,
}: {
  rooms: RoomOption[]
  defaultRoomId?: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [roomId, setRoomId] = useState(rooms.some(r => r.id === defaultRoomId) ? defaultRoomId! : '')
  const [moveIn, setMoveIn] = useState(() => new Date().toISOString().slice(0, 10))

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const full_name = (form.elements.namedItem('full_name') as HTMLInputElement).value.trim()
    const phone = (form.elements.namedItem('phone') as HTMLInputElement).value.trim()
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value
    const room_id = (form.elements.namedItem('room_id') as HTMLSelectElement).value
    const move_in_date = (form.elements.namedItem('move_in_date') as HTMLInputElement).value

    const res = await fetch('/api/admin/create-tenant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, phone: phone || null, email, password, room_id, move_in_date }),
    })

    const body = await res.json()

    if (!res.ok) {
      setError(body.error ?? 'Something went wrong')
      setLoading(false)
      return
    }

    router.push('/admin/tenants')
    router.refresh()
  }

  const noRoom = rooms.length === 0

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <form onSubmit={handleSubmit} className={`${panelClass} order-2 md:order-1`}>
        {noRoom && (
          <p className="mb-5 rounded-2xl bg-lp-peach px-4 py-3 text-sm text-lp-ink">
            ยังเพิ่มผู้เช่าไม่ได้ ทุกห้องมีผู้เช่าหรืออยู่ระหว่างซ่อมบำรุง{' '}
            <Link href="/admin/rooms/new" className="font-semibold text-lp-orange-strong underline underline-offset-4">เพิ่มห้องใหม่</Link>
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="ชื่อ-นามสกุล">
            <input name="full_name" type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="เช่น สมชาย ใจดี" className={inputClass} />
          </Field>
          <Field label="เบอร์โทรศัพท์">
            <input name="phone" type="tel" placeholder="เช่น 0812345678" className={inputClass} />
          </Field>
          <Field label="อีเมล (ใช้เข้าสู่ระบบ)">
            <input name="email" type="email" required autoComplete="off" placeholder="tenant@example.com" className={inputClass} />
          </Field>
          <Field label="รหัสผ่าน">
            <input name="password" type="text" required minLength={6} autoComplete="off" placeholder="อย่างน้อย 6 ตัวอักษร" className={inputClass} />
          </Field>
          <Field label="ห้องพัก">
            <select name="room_id" required disabled={noRoom} value={roomId} onChange={e => setRoomId(e.target.value)} className={`${inputClass} disabled:bg-lp-bg`}>
              <option value="" disabled>{noRoom ? 'ไม่มีห้องว่าง' : 'เลือกห้อง'}</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>
                  ห้อง {r.room_number}{r.floor != null ? ` (ชั้น ${r.floor})` : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="วันที่เข้าพัก">
            <input name="move_in_date" type="date" required value={moveIn} onChange={e => setMoveIn(e.target.value)} className={inputClass} />
          </Field>
        </div>

        {error && <p role="alert" className={errorClass}>{error}</p>}

        <div className={actionsClass}>
          <Link href="/admin/tenants" className={cancelClass}>ยกเลิก</Link>
          <button type="submit" disabled={loading || noRoom} className={submitClass}>
            {loading ? 'กำลังเพิ่ม…' : 'เพิ่มผู้เช่า'}
          </button>
        </div>
      </form>

      <TenantPreview name={name.trim()} room={rooms.find(r => r.id === roomId)?.room_number ?? null} moveIn={moveIn} />
    </div>
  )
}
