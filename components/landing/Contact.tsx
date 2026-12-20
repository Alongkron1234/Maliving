import InquiryModal from './InquiryModal'
import Reveal from './Reveal'

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="px-4 py-16">
      <Reveal className="mx-auto max-w-4xl rounded-3xl bg-lp-peach px-6 py-12 text-center">
        <h2 id="contact-title" className="text-3xl font-bold text-lp-ink sm:text-4xl">สนใจห้องพัก? นัดดูห้องได้เลย</h2>
        <p className="mt-3 mb-6 text-lp-ink">ฝากชื่อและเบอร์โทรไว้ แล้วเราจะติดต่อกลับ</p>
        <InquiryModal />
      </Reveal>
    </section>
  )
}
