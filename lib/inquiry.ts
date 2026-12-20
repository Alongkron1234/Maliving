import { z } from 'zod'

export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร').max(80, 'ชื่อยาวเกินไป'),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^0\d{8,9}$/, 'กรุณากรอกเบอร์โทร 9–10 หลัก ขึ้นต้นด้วย 0')),
  preferred_floor: z.enum(['1', '2'], { error: 'กรุณาเลือกชั้น' }).transform(Number),
})

export type InquiryState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Partial<Record<'name' | 'phone' | 'preferred_floor', string>>
  values?: { name: string; phone: string; preferred_floor: string }
}
