import InquiryModal from './InquiryModal'
import Reveal from './Reveal'

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="px-4 py-16">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-lp-peach px-6 py-14 text-center">
        <span aria-hidden className="absolute -left-12 -top-16 size-48 rounded-full bg-white/50" />
        <span aria-hidden className="absolute -bottom-20 -right-10 size-64 rounded-full bg-[#ffd9bb]" />
        <div className="relative">
        <h2 id="contact-title" className="text-3xl font-bold text-lp-ink sm:text-4xl">สนใจห้องพัก? นัดดูห้องได้เลย</h2>
        <p className="mt-3 mb-6 text-lp-ink">ฝากชื่อและเบอร์โทรไว้ แล้วเราจะติดต่อกลับ</p>
        <InquiryModal />
        </div>
      </Reveal>
    </section>
  )
}
