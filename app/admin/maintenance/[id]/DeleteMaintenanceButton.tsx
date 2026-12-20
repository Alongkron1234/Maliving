'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'

export default function DeleteMaintenanceButton({ requestId }: { requestId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!window.confirm('ลบรายการแจ้งซ่อมนี้? ไม่สามารถกู้คืนได้')) return

    setLoading(true)
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('maintenance_requests').delete().eq('id', requestId)
    if (error) {
      window.alert(`ลบไม่สำเร็จ: ${error.message}`)
      setLoading(false)
      return
    }

    router.push('/admin/maintenance')
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#f0a8a8] bg-white px-5 text-sm font-semibold text-[#b02222] transition-colors hover:bg-[#fdecec] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 size={15} />
      {loading ? 'กำลังลบ…' : 'ลบรายการ'}
    </button>
  )
}
