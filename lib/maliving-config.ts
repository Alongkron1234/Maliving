// ข้อมูลของหอพักที่แสดงบนหน้า landing — แก้ที่นี่ที่เดียว
// ค่าที่ขึ้นต้นด้วย 'TODO' จะแสดงเป็นข้อความเฉยๆ (ไม่เป็นลิงก์)
export const maliving = {
  name: 'Maliving',
  nameThai: 'หอพักมาลี ลิฟวิ่ง',
  badge: 'MALEE LIVING • หอพักมาลี ลิฟวิ่ง',
  roomCount: 8,
  floorCount: 2,
  floors: [
    { floor: 1, price: 1500 },
    { floor: 2, price: 1400 },
  ],
  phone: 'TODO: เบอร์โทรติดต่อ',
  address: 'TODO: ที่อยู่หอพัก',
  mapUrl: 'TODO: ลิงก์แผนที่',
  lineUrl: 'TODO: ลิงก์ Line OA',
  houseRules: ['TODO: กฎระเบียบหอพัก'],
  amenities: ['ใกล้ตลาด', 'ใกล้ 7-Eleven'],
} as const

export const isTodo = (value: string) => value.startsWith('TODO')

export const baht = (value: number) => `฿${value.toLocaleString('en-US')}`
