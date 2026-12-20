import type { MaintenancePriority, MaintenanceStatus } from '@/lib/types/database'

export const STATUS_ORDER: MaintenanceStatus[] = ['open', 'in_progress', 'resolved', 'closed']
export const PRIORITY_ORDER: MaintenancePriority[] = ['low', 'medium', 'high']

export const STATUS: Record<MaintenanceStatus, { label: string; badge: string; column: string; dot: string }> = {
  open: { label: 'เปิดใหม่', badge: 'bg-[#fdecec] text-[#b02222]', column: 'bg-[#fdf1f1]', dot: 'bg-[#d64545]' },
  in_progress: { label: 'กำลังดำเนินการ', badge: 'bg-[#fef3c7] text-[#92500a]', column: 'bg-[#fff8e3]', dot: 'bg-[#e0a21a]' },
  resolved: { label: 'แก้ไขแล้ว', badge: 'bg-[#dcefe3] text-[#1f6b47]', column: 'bg-[#eef7f1]', dot: 'bg-[#2f8a5b]' },
  closed: { label: 'ปิดงาน', badge: 'bg-[#e8edf4] text-lp-body', column: 'bg-[#eef1f6]', dot: 'bg-[#8a96ab]' },
}

export const PRIORITY: Record<MaintenancePriority, { label: string; badge: string }> = {
  low: { label: 'ทั่วไป', badge: 'bg-[#e8edf4] text-lp-body' },
  medium: { label: 'ปานกลาง', badge: 'bg-lp-peach text-lp-orange-strong' },
  high: { label: 'เร่งด่วน', badge: 'bg-[#fdecec] text-[#b02222]' },
}
