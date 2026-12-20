// โครงหน้าชั่วคราวระหว่างรอข้อมูลจากเซิร์ฟเวอร์ — กดเมนูแล้วเห็นผลทันที
export default function AdminLoading() {
  const block = 'rounded-3xl border border-lp-line bg-white motion-safe:animate-pulse'
  return (
    <div role="status" className="mx-auto max-w-7xl p-5 sm:p-8">
      <span className="sr-only">กำลังโหลด</span>
      <div aria-hidden>
        <div className="mb-2 h-8 w-48 rounded-full bg-lp-line motion-safe:animate-pulse" />
        <div className="mb-6 h-4 w-72 max-w-full rounded-full bg-lp-line motion-safe:animate-pulse" />
        <div className={`${block} mb-5 h-72`} />
        <div className="grid gap-5 sm:grid-cols-2">
          <div className={`${block} h-40`} />
          <div className={`${block} h-40`} />
        </div>
      </div>
    </div>
  )
}
