'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'

export default function RemoveTenantButton({
  tenantId,
  profileId,
  roomId,
  tenantName,
}: {
  tenantId: string
  profileId: string
  roomId: string
  tenantName: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleRemove() {
    if (
      !window.confirm(
        `ให้ ${tenantName} ย้ายออก? บัญชีผู้ใช้จะถูกลบ และห้องจะถูกตั้งเป็นว่างถ้าไม่มีผู้เช่าคนอื่นเหลืออยู่`
      )
    )
      return

    setLoading(true)
    setError(null)

    const res = await fetch('/api/admin/remove-tenant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenant_id: tenantId, profile_id: profileId, room_id: roomId }),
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

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        onClick={handleRemove}
        disabled={loading}
        className="inline-flex items-center gap-2 min-h-11 cursor-pointer border border-[#f3c4c4] text-[#b02222] text-sm font-semibold px-5 rounded-full hover:bg-[#fdecec] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <LogOut size={15} />
        {loading ? 'กำลังย้ายออก…' : 'ย้ายออก'}
      </button>
      {error && (
        <p className="text-xs text-[#DC2626] max-w-xs">{error}</p>
      )}
    </div>
  )
}