'use server'

import { inquirySchema, type InquiryState } from '@/lib/inquiry'
import { createClient } from '@/lib/supabase/server'

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // honeypot: คนมองไม่เห็นช่องนี้ ถ้ามีค่าแปลว่าเป็น bot — ตอบเหมือนสำเร็จแต่ไม่บันทึก
  if (formData.get('website')) return { status: 'success' }

  const values = {
    name: String(formData.get('name') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    preferred_floor: String(formData.get('preferred_floor') ?? ''),
  }
  const parsed = inquirySchema.safeParse(values)

  if (!parsed.success) {
    const errors: InquiryState['errors'] = {}
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof typeof values] ??= issue.message
    }
    return { status: 'error', errors, values }
  }

  const supabase = await createClient()
  // ไม่ต่อ .select() เพราะ RLS ไม่เปิดให้อ่านตารางนี้
  // cast ตามแบบที่ codebase ใช้: type ของ Database ทำให้ insert กลายเป็น never
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('room_inquiries').insert(parsed.data)

  if (error) {
    console.error('[landing/inquiry]', error.message)
    const message = String(error.message).includes('rate_limited')
      ? 'มีการส่งคำขอถี่เกินไป กรุณาลองใหม่ภายหลัง'
      : 'ส่งข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง'
    return { status: 'error', message, values }
  }

  return { status: 'success' }
}
