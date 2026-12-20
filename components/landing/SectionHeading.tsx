export default function SectionHeading({ pill, title, children, id }: {
  pill: string
  title: string
  children?: React.ReactNode
  id: string
}) {
  return (
    <div className="max-w-2xl">
      <p className="inline-block rounded-full bg-lp-peach px-3 py-1 text-xs font-bold text-lp-orange-strong">{pill}</p>
      <h2 id={id} className="mt-3 text-3xl font-bold text-lp-ink sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 leading-relaxed">{children}</p>}
    </div>
  )
}
