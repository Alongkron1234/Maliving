'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { Field, TenantPreview, actionsClass, cancelClass, errorClass, inputClass, panelClass, submitClass } from '@/components/admin/TenantFormParts'

type TenantForEdit = {
  id: string
  move_in_date: string
  profiles: { id: string; full_name: string; phone: string | null }
  rooms: { room_number: string } | null
}

export default function TenantEditForm({ tenant }: { tenant: TenantForEdit }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState(tenant.profiles.full_name)
  const [moveIn, setMoveIn] = useState(tenant.move_in_date)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const full_name = (form.elements.namedItem('full_name') as HTMLInputElement).value.trim()
    const phone = (form.elements.namedItem('phone') as HTMLInputElement).value.trim()
    const move_in_date = (form.elements.namedItem('move_in_date') as HTMLInputElement).value
    const password = (form.elements.namedItem('password') as HTMLInputElement).value.trim()

    // Password change needs the Admin API (service role) — can't go through RLS like the rest of this form
    if (password) {
      const res = await fetch('/api/admin/reset-tenant-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_id: tenant.profiles.id, password }),
      })
      if (!res.ok) {
        const body = await res.json()
        setError(body.error ?? 'Failed to reset password')
        setLoading(false)
        return
      }
    }

    const supabase = createClient()

    // Update profile (full_name + phone)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: profileError } = await (supabase as any)
      .from('profiles')
      .update({ full_name, phone: phone || null, updated_at: new Date().toISOString() })
      .eq('id', tenant.profiles.id)

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    // Update tenant move_in_date
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: tenantError } = await (supabase as any)
      .from('tenants')
      .update({ move_in_date, updated_at: new Date().toISOString() })
      .eq('id', tenant.id)

    if (tenantError) {
      setError(tenantError.message)
      setLoading(false)
      return
    }

    router.push(`/admin/tenants/${tenant.id}`)
    router.refresh()
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <form onSubmit={handleSubmit} className={`${panelClass} order-2 md:order-1`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="ชื่อ-นามสกุล">
            <input name="full_name" type="text" required value={name} onChange={e => setName(e.target.value)} className={inputClass} />
          </Field>
          <Field label="เบอร์โทรศัพท์">
            <input name="phone" type="tel" defaultValue={tenant.profiles.phone ?? ''} placeholder="เช่น 0812345678" className={inputClass} />
          </Field>
          <Field label="วันที่เข้าพัก" wide>
            <input name="move_in_date" type="date" required value={moveIn} onChange={e => setMoveIn(e.target.value)} className={inputClass} />
          </Field>
          <div className="rounded-2xl bg-lp-bg p-4 sm:col-span-2">
            <Field label="ตั้งรหัสผ่านใหม่">
              <input name="password" type="text" minLength={6} autoComplete="off" placeholder="เว้นว่างไว้ถ้าไม่เปลี่ยน (อย่างน้อย 6 ตัว)" className={inputClass} />
            </Field>
            <p className="mt-2 text-xs">
              ระบบเก็บรหัสผ่านแบบเข้ารหัสทางเดียว จึงแสดงรหัสเดิมไม่ได้ กรอกช่องนี้เพื่อ<strong>ตั้งรหัสใหม่ทับ</strong>เท่านั้น
            </p>
          </div>
        </div>

        {error && <p role="alert" className={errorClass}>{error}</p>}

        <div className={actionsClass}>
          <Link href={`/admin/tenants/${tenant.id}`} className={cancelClass}>ยกเลิก</Link>
          <button type="submit" disabled={loading} className={submitClass}>
            {loading ? 'กำลังบันทึก…' : 'บันทึกการเปลี่ยนแปลง'}
          </button>
        </div>
      </form>

      <TenantPreview name={name.trim()} room={tenant.rooms?.room_number ?? null} moveIn={moveIn} />
    </div>
  )
}
