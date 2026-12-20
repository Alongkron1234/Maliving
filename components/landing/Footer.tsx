import Image from 'next/image'
import { isTodo, maliving } from '@/lib/maliving-config'
import logo from '@/public/images/logo-word.webp'

function Item({ value, href, text }: { value: string; href: string; text?: string }) {
  if (isTodo(value)) return <li>{value}</li>
  return (
    <li>
      <a href={href} className="underline">{text ?? value}</a>
    </li>
  )
}

export default function Footer() {
  return (
    <footer className="border-t border-lp-line bg-white text-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:justify-between">
        <div>
          <Image src={logo} alt={maliving.name} className="mb-2 h-9 w-auto" />
          <p>{maliving.nameThai}</p>
        </div>
        <ul className="space-y-1">
          <Item value={maliving.phone} href={`tel:${maliving.phone}`} />
          <li>{maliving.address}</li>
          <Item value={maliving.mapUrl} href={maliving.mapUrl} text="ดูแผนที่" />
          <Item value={maliving.lineUrl} href={maliving.lineUrl} text="Line OA" />
        </ul>
        <div className="sm:text-right">
          <p>© {new Date().getFullYear()} {maliving.name}</p>
          <a href="#home" className="inline-block py-2 font-bold text-lp-orange-strong">กลับขึ้นด้านบน ↑</a>
        </div>
      </div>
    </footer>
  )
}
