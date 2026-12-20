// หัวมาสคอตขนาดไอคอน — กะพริบตาด้วย .lp-bot-blink ใน globals.css
export default function RobotMascot({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="24 2 152 138" className={className}>
      <path d="M100 42 V22" stroke="#ffe6d3" strokeWidth="9" strokeLinecap="round" />
      <circle cx="100" cy="19" r="13" fill="#ffd27a" />
      <rect x="28" y="62" width="24" height="44" rx="12" fill="#ffe6d3" />
      <rect x="148" y="62" width="24" height="44" rx="12" fill="#ffe6d3" />
      <rect x="42" y="38" width="116" height="96" rx="40" fill="#ffe6d3" />
      <rect x="56" y="54" width="88" height="62" rx="26" fill="#16213a" />
      <g className="lp-bot-blink" fill="#ffd27a">
        <ellipse cx="80" cy="80" rx="10" ry="13" />
        <ellipse cx="120" cy="80" rx="10" ry="13" />
      </g>
      <path d="M86 99 Q100 109 114 99" fill="none" stroke="#ffd27a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
