'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import RobotMascot from '@/components/landing/RobotMascot'
import loginImage from '@/public/images/maliving-login.webp'

const inputClass =
  'w-full rounded-full border border-slate-400 bg-white px-5 py-3 text-base text-lp-ink placeholder:text-slate-500'

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const email = (form.elements.namedItem('email') as HTMLInputElement).value
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      // status 400 = ข้อมูลเข้าสู่ระบบผิด นอกนั้นคือระบบ/เครือข่ายมีปัญหา
      setError(
        error.status === 400
          ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
          : 'เชื่อมต่อระบบไม่ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      )
      setLoading(false)
      return
    }

    const role = data.user?.app_metadata?.role
    router.push(role === 'admin' ? '/admin' : '/tenant')
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-3 sm:p-6">
      <div className="grid w-full max-w-md overflow-hidden rounded-[2rem] border border-lp-line bg-white p-3 shadow-lp lg:min-h-[min(42rem,calc(100vh-3rem))] lg:max-w-6xl lg:grid-cols-2">
        {/* ซ้าย: ฟอร์ม */}
        <div className="order-2 flex flex-col rounded-3xl bg-linear-to-b from-white via-white to-lp-peach/60 px-4 py-5 sm:px-8 lg:order-1">
          <Link href="/" className="flex w-fit items-center gap-2 rounded-full border border-lp-line bg-white py-1.5 pl-1.5 pr-4 text-lg font-bold text-lp-orange-strong">
            <span className="grid size-9 place-items-center rounded-full bg-lp-orange-strong">
              <RobotMascot className="size-7" />
            </span>
            Maliving
          </Link>

          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
            <h1 className="text-center text-3xl font-bold text-lp-ink">ยินดีต้อนรับกลับบ้าน</h1>
            <p className="mt-2 text-center text-sm">เข้าสู่ระบบเพื่อดูบิลและแจ้งซ่อม</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block pl-4 text-sm font-medium">อีเมล</label>
                <input id="email" name="email" type="email" required autoComplete="email" placeholder="example@email.com" className={inputClass} />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block pl-4 text-sm font-medium">รหัสผ่าน</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className={`${inputClass} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="แสดงรหัสผ่าน"
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-2 my-auto grid size-10 place-items-center rounded-full"
                  >
                    {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="!mt-6 w-full rounded-full bg-lp-orange-strong py-3.5 font-bold text-white hover:bg-lp-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm">ลืมรหัสผ่าน? ติดต่อแอดมินหอพัก</p>
          </div>

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <p>
              สนใจเช่าห้อง?{' '}
              <Link href="/#contact" className="font-bold text-lp-ink underline">นัดดูห้อง</Link>
            </p>
            <Link href="/" className="underline">กลับหน้าแรก</Link>
          </div>
        </div>

        {/* ขวา: ภาพ */}
        <div className="relative order-1 h-44 overflow-hidden rounded-3xl lg:order-2 lg:h-auto">
          <Image
            src={loginImage}
            alt="ภาพวาดระเบียงหอพักยามเย็น มีต้นไม้กระถางและแก้วชาบนเก้าอี้ไม้"
            fill
            loading="eager"
            placeholder="blur"
            sizes="(min-width: 1024px) 560px, 448px"
            className="object-cover"
          />
        </div>
      </div>
    </main>
  )
}
