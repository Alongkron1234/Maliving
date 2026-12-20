import { baht, maliving } from '@/lib/maliving-config'
import { ROOMS_BY_FLOOR } from './rooms3d'

const BAY = 92

// ภาพวาดหน้าตึกทีละชั้น ห้องเรียงตามจริงเมื่อมองจากถนน
function FloorDrawing({ floor }: { floor: number }) {
  const upper = floor === 2
  return (
    <svg viewBox="0 0 400 220" role="img" aria-label={`ภาพวาดชั้น ${floor} ห้อง ${ROOMS_BY_FLOOR[floor].join(', ')}`} className="block w-full">
      <rect width="400" height="220" fill={upper ? '#eaf3fb' : '#fff3e6'} />
      <circle cx={upper ? 362 : 38} cy="28" r="16" fill="#ffd27a" />
      {upper && <path d="M6 58 L30 26 H370 L394 58 Z" fill="#b5503a" />}
      <rect x="16" y="56" width="368" height="134" fill="#fbf1dd" />
      {ROOMS_BY_FLOOR[floor].map((room, i) => (
        <g key={room} transform={`translate(${16 + i * BAY} 0)`}>
          <rect x="14" y="98" width="28" height="92" rx="2" fill="#70808f" />
          <circle cx="36" cy="146" r="2.5" fill="#ffd27a" />
          <rect x="49" y="108" width="33" height="34" rx="2" fill="#3d454d" />
          {[115, 122, 129, 136].map(y => (
            <path key={y} d={`M51 ${y} H80`} stroke="#9bb0bb" strokeWidth="3" />
          ))}
          <g className="lp-badge" style={{ '--i': i } as React.CSSProperties}>
            <circle cx="46" cy="80" r="13" fill="#a84e0c" />
            <text x="46" y="85" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{room}</text>
          </g>
          {upper && (
            <path d="M3 108 C6 90 10 90 15 86 C19 66 30 61 46 61 C62 61 73 66 77 86 C82 90 86 90 89 108" fill="none" stroke="#d9773f" strokeWidth="4" />
          )}
        </g>
      ))}
      {[0, 1, 2, 3, 4].map(i => (
        <rect key={i} x={13 + i * BAY} y="56" width="6" height="134" fill="#d9773f" />
      ))}
      {upper ? (
        <>
          <rect x="12" y="154" width="376" height="7" fill="#d9773f" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={20 + i * 12.3} y="161" width="5" height="29" rx="2.5" fill="#fff" />
          ))}
          <rect x="8" y="190" width="384" height="18" fill="#d9773f" />
        </>
      ) : (
        <>
          <rect x="12" y="166" width="376" height="7" fill="#fff" />
          {Array.from({ length: 23 }, (_, i) => (
            <path key={i} d={`M${20 + i * 16} 182 l7 -9 l7 9 l-7 9 Z`} fill="none" stroke="#c9c0ac" strokeWidth="2.5" />
          ))}
          <rect x="0" y="191" width="400" height="29" fill="#d9d2c4" />
        </>
      )}
    </svg>
  )
}

export default function FloorCards() {
  return (
    <ul className="lp-stagger grid gap-5 sm:grid-cols-2">
      {maliving.floors.map(f => (
        <li key={f.floor} className="overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp transition-transform duration-300 motion-safe:hover:-translate-y-1.5">
          <FloorDrawing floor={f.floor} />
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h3 className="font-bold text-lp-ink">ห้องพักชั้น {f.floor}</h3>
              <p className="text-sm">ห้อง {[...ROOMS_BY_FLOOR[f.floor]].sort().join(' · ')}</p>
            </div>
            <p className="text-right">
              <span className="block text-3xl font-bold text-lp-orange-text">{baht(f.price)}</span>
              <span className="text-xs">ต่อเดือน</span>
            </p>
            <a href="#contact" className="w-full rounded-full bg-lp-peach py-2.5 text-center text-sm font-bold text-lp-orange-strong transition-colors hover:bg-lp-orange-strong hover:text-white">
              สนใจชั้นนี้ นัดดูห้อง
            </a>
          </div>
        </li>
      ))}
    </ul>
  )
}
