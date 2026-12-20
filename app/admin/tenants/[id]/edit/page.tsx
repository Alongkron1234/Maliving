import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import TenantEditForm from './TenantEditForm'
import { notoSansThai } from '@/components/landing/font'

type TenantForEdit = {
  id: string
  move_in_date: string
  profiles: { id: string; full_name: string; phone: string | null } | null
  rooms: { room_number: string } | null
}

export default async function EditTenantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: rawTenant } = await supabase
    .from('tenants')
    .select('id, move_in_date, profiles(*), rooms(room_number)')
    .eq('id', id)
    .single()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tenant: TenantForEdit | null = rawTenant as any

  if (!tenant || !tenant.profiles) notFound()

  const profile = tenant.profiles

  return (
    <div className={`dash-root ${notoSansThai.variable} mx-auto max-w-4xl p-5 sm:p-8`}>
      <Link
        href={`/admin/tenants/${id}`}
        className="group mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:text-lp-orange-strong"
      >
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        กลับไปหน้า {profile.full_name}
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-lp-ink">แก้ไข {profile.full_name}</h1>
        <p className="mt-1 text-sm">แก้ไขข้อมูลส่วนตัวของผู้เช่าคนนี้</p>
      </div>

      <TenantEditForm tenant={{ ...tenant, profiles: profile }} />
    </div>
  )
}