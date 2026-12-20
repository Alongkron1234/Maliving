// แผนที่วาดเองโดยประมาณ (ไม่ใช่มาตราส่วนจริง) — พิกัดอยู่ใน viewBox เดียวกันทั้งหมด
const places = [
  { label: 'หอพัก Maliving', color: 'bg-lp-orange-strong' },
  { label: 'ตลาด', color: 'bg-[#2f7d5b]' },
  { label: '7-Eleven', color: 'bg-[#3b5ba9]' },
]

const roadLabel = 'fill-lp-body text-[40px] font-medium md:text-[26px]'

function Pin({ x, y, width, text, fill, order }: { x: number; y: number; width: number; text: string; fill: string; order: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="lp-pin" style={{ '--i': order } as React.CSSProperties}>
      <g className="scale-[1.35] md:scale-[0.75]">
      <path d="M0 0 L-18 -26 H18 Z" className={fill} />
      <rect x={-width / 2} y={-100} width={width} height={76} rx={38} className={fill} />
      <text y={-47} textAnchor="middle" className="fill-white text-[42px] font-bold">{text}</text>
      </g>
      </g>
    </g>
  )
}

export default function NeighborhoodMap() {
  return (
    <figure className="overflow-hidden rounded-3xl border border-lp-line bg-white shadow-lp">
      <svg
        viewBox="-300 -70 2200 1150"
        role="img"
        aria-label="แผนที่โดยประมาณ: หอพัก Maliving อยู่ริมซอย ตลาดอยู่ฝั่งตรงข้ามเยื้องไปทางซ้าย 7-Eleven อยู่ทางขวา ริมซอยเอกชัย 132"
        className="block w-full bg-lp-bg"
      >
        {/* บล็อกอาคารรอบๆ และพื้นที่สีเขียว */}
        <g className="fill-lp-line">
          <path d="M130 90 L300 60 L360 250 L200 310 Z" />
          <path d="M370 110 L520 80 L570 250 L420 300 Z" />
          <path d="M470 560 L610 515 L720 850 L590 860 Z" />
          <rect x="1080" y="420" width="190" height="90" rx="12" transform="rotate(-14 1175 465)" />
          <rect x="1420" y="300" width="100" height="200" rx="12" transform="rotate(-20 1470 400)" />
          <rect x="780" y="520" width="260" height="140" rx="12" transform="rotate(-14 910 590)" />
          <path d="M-270 40 L-90 -20 L10 230 L-170 290 Z" />
          <path d="M-280 360 L-60 290 L20 480 L-200 550 Z" />
          <path d="M-250 850 L-20 770 L60 990 L-170 1060 Z" />
          <path d="M40 790 L190 740 L270 960 L120 1010 Z" />
          <path d="M140 -60 L420 -60 L450 40 L170 95 Z" />
          <path d="M430 940 L700 920 L720 1060 L470 1070 Z" />
          <rect x="1330" y="-20" width="190" height="150" rx="12" transform="rotate(-20 1425 55)" />
          <rect x="1590" y="120" width="130" height="260" rx="12" transform="rotate(-22 1655 250)" />
          <rect x="1700" y="480" width="150" height="300" rx="12" transform="rotate(-22 1775 630)" />
          <rect x="1290" y="870" width="220" height="140" rx="12" transform="rotate(-18 1400 940)" />
        </g>
        <path d="M880 920 L1270 830 L1350 1040 L950 1060 Z" className="fill-[#dcefe3]" />
        <path d="M680 -60 L1080 -60 L1140 70 L680 70 Z" className="fill-[#dcefe3]" />
        <path d="M680 70 L1140 70 L1190 200 L760 340 Z" className="fill-[#dcefe3]" />
        <path d="M760 760 L1060 670 L1140 860 L800 860 Z" className="fill-[#dcefe3]" />

        {/* ถนน */}
        <g className="stroke-white" fill="none" strokeLinecap="round">
          <path d="M-340 757 L1250 215" strokeWidth="74" />
          <path d="M1130 -110 L1660 1188" strokeWidth="62" />
          <path d="M-45 -125 L225 560" strokeWidth="34" />
          <path d="M200 575 L400 1121" strokeWidth="34" />
        </g>
        <text className={roadLabel} transform="translate(760 395) rotate(-18.8)">ซอย</text>
        <text className={roadLabel} transform="translate(1283 290) rotate(67.8)">ซอยเอกชัย 132</text>
        <text className={roadLabel} transform="translate(62 160) rotate(68.5)">ซอยเอื้อสงบ 2</text>
        <text className={roadLabel} transform="translate(215 640) rotate(70)">ซอยเอื้อสงบ 1</text>

        {/* สถานที่: รูปทรงเดียวกันทั้งหมด ต่างกันแค่สี */}
        <rect x="518" y="290" width="200" height="115" rx="18" transform="rotate(-18 618 347)" className="fill-lp-peach stroke-lp-orange-strong" strokeWidth="6" />
        <rect x="350" y="658" width="200" height="115" rx="18" transform="rotate(-18 450 715)" className="fill-[#dcefe3] stroke-[#2f7d5b]" strokeWidth="6" />
        <rect x="1215" y="625" width="200" height="115" rx="18" transform="rotate(-18 1315 682)" className="fill-[#e3e9f8] stroke-[#3b5ba9]" strokeWidth="6" />

        <Pin x={618} y={325} width={410} order={0} text="หอพัก Maliving" fill="fill-lp-orange-strong" />
        <Pin x={450} y={693} width={180} order={1} text="ตลาด" fill="fill-[#2f7d5b]" />
        <Pin x={1310} y={660} width={260} order={2} text="7-Eleven" fill="fill-[#3b5ba9]" />
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3 text-sm">
        {places.map((p) => (
          <span key={p.label} className="flex items-center gap-2 font-medium text-lp-ink">
            <span aria-hidden className={`size-3 rounded-full ${p.color}`} />
            {p.label}
          </span>
        ))}
        <span className="text-xs sm:ml-auto">แผนที่โดยประมาณ ไม่ใช่มาตราส่วนจริง</span>
      </figcaption>
    </figure>
  )
}
