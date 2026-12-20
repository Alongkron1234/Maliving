// "อยู่มาแล้ว 5 เดือน" / "อยู่มาแล้ว 1 ปี 2 เดือน"
export function stayedFor(moveIn: string, now = new Date()) {
  const start = new Date(moveIn)
  if (start > now) return 'ยังไม่ถึงวันเข้าพัก'
  const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth() - (now.getDate() < start.getDate() ? 1 : 0)
  if (months < 1) return 'เพิ่งเข้าพักเดือนนี้'
  const years = Math.floor(months / 12)
  const rest = months % 12
  return `อยู่มาแล้ว ${[years ? `${years} ปี` : '', rest ? `${rest} เดือน` : ''].filter(Boolean).join(' ')}`
}
