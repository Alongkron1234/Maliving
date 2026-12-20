import { createClient } from '@/lib/supabase/server'
import PaymentsView from './PaymentsView'

type PendingSlipRaw = {
  id: string
  amount: number
  slip_url: string | null
  created_at: string
  bill_id: string
  bills: {
    billing_month: number
    billing_year: number
    rooms: { room_number: string; floor: number | null } | null
  } | null
  tenants: {
    profiles: { full_name: string } | null
  } | null
}

type PaymentRaw = {
  id: string
  amount: number
  method: string
  paid_at: string
  bill_id: string
  bills: {
    billing_month: number
    billing_year: number
    rooms: { room_number: string; floor: number | null } | null
  } | null
  tenants: {
    profiles: { full_name: string } | null
  } | null
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string; view?: string }>
}) {
  const { month: monthStr, year: yearStr, view } = await searchParams
  const now = new Date()
  const month = parseInt(monthStr ?? String(now.getMonth() + 1))
  const year = parseInt(yearStr ?? String(now.getFullYear()))
  const showAll = view === 'all'

  const supabase = await createClient()

  let query = supabase
    .from('payments')
    .select('id, amount, method, paid_at, bill_id, bills!inner(billing_month, billing_year, rooms(room_number, floor)), tenants(profiles(full_name))')
    .eq('status', 'confirmed')
    .order('paid_at', { ascending: false })

  if (!showAll) {
    query = query.eq('bills.billing_month', month).eq('bills.billing_year', year)
  }

  const { data: rawPayments } = await query

  const { data: rawPending } = await supabase
    .from('payments')
    .select('id, amount, slip_url, created_at, bill_id, bills!inner(billing_month, billing_year, rooms(room_number, floor)), tenants(profiles(full_name))')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const pendingSlips = await Promise.all(
    ((rawPending as unknown as PendingSlipRaw[]) ?? []).map(async p => {
      let signedUrl: string | null = null
      if (p.slip_url) {
        const { data } = await supabase.storage.from('payment-slips').createSignedUrl(p.slip_url, 600)
        signedUrl = data?.signedUrl ?? null
      }
      return {
        id: p.id,
        amount: p.amount,
        created_at: p.created_at,
        bill_id: p.bill_id,
        slip_signed_url: signedUrl,
        tenant_name: p.tenants?.profiles?.full_name ?? '—',
        room_number: p.bills?.rooms?.room_number ?? '—',
        floor: p.bills?.rooms?.floor ?? null,
        billing_month: p.bills?.billing_month ?? 1,
        billing_year: p.bills?.billing_year ?? 0,
      }
    })
  )

  const payments = ((rawPayments as unknown as PaymentRaw[]) ?? []).map(p => ({
    id: p.id,
    amount: p.amount,
    method: p.method,
    paid_at: p.paid_at,
    bill_id: p.bill_id,
    tenant_name: p.tenants?.profiles?.full_name ?? '—',
    room_number: p.bills?.rooms?.room_number ?? '—',
    floor: p.bills?.rooms?.floor ?? null,
    billing_month: p.bills?.billing_month ?? 1,
    billing_year: p.bills?.billing_year ?? 0,
  }))

  return <PaymentsView payments={payments} pendingSlips={pendingSlips} month={month} year={year} showAll={showAll} />
}
