'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, Paperclip, X, AlertTriangle, FlaskConical, ImageIcon, MessageSquarePlus, ShieldCheck, Gauge, ReceiptText, Wallet, Wrench, Megaphone, LayoutDashboard } from 'lucide-react'
import RobotMascot from '@/components/landing/RobotMascot'

type Role = 'system' | 'user' | 'assistant' | 'tool'
interface ToolCall { id: string; type: 'function'; function: { name: string; arguments: string } }
interface AgentMessage { role: Role; content: string | null; tool_calls?: ToolCall[]; tool_call_id?: string; name?: string }
interface PendingToolCall { id: string; name: string; arguments: Record<string, unknown> }

const TOOL_LABELS: Record<string, string> = {
  save_meter_reading: 'บันทึกเลขมิเตอร์',
  save_meter_readings_bulk: 'บันทึกเลขมิเตอร์หลายห้องพร้อมกัน',
  generate_bill: 'ออกบิล',
  delete_bill: 'ลบบิล',
  record_payment: 'บันทึกการชำระเงิน',
  undo_payment: 'ยกเลิกการชำระเงิน',
  create_room: 'เพิ่มห้องใหม่',
  update_room: 'แก้ไขห้อง',
  delete_room: 'ลบห้อง (พร้อมข้อมูลที่เกี่ยวข้องทั้งหมด)',
  create_tenant: 'สร้างผู้เช่าใหม่',
  update_tenant: 'แก้ไขข้อมูลผู้เช่า',
  move_out_tenant: 'ให้ผู้เช่าย้ายออก',
  reset_tenant_password: 'ตั้งรหัสผ่านใหม่ให้ผู้เช่า',
  create_maintenance_request: 'สร้างรายการแจ้งซ่อม',
  update_maintenance_status: 'อัปเดตสถานะแจ้งซ่อม',
  delete_maintenance_request: 'ลบรายการแจ้งซ่อม',
  create_announcement: 'สร้างประกาศ (ผู้เช่าทุกคนจะเห็น)',
  update_announcement: 'แก้ไขประกาศ',
  delete_announcement: 'ลบประกาศ',
  toggle_pin_announcement: 'ปักหมุด/ยกเลิกปักหมุดประกาศ',
}

const DANGEROUS_TOOLS = new Set([
  'delete_room', 'delete_bill', 'delete_maintenance_request', 'delete_announcement',
  'reset_tenant_password', 'move_out_tenant',
])

// ชื่อช่องในการ์ดยืนยัน
const FIELD_LABELS: Record<string, string> = {
  room_number: 'เลขห้อง', room_id: 'รหัสห้อง', floor: 'ชั้น', rent_price: 'ค่าเช่า (บาท)', status: 'สถานะ',
  month: 'เดือน', year: 'ปี (ค.ศ.)', electric_current: 'ไฟ: ครั้งนี้', electric_previous: 'ไฟ: ครั้งก่อน',
  water_current: 'น้ำ: ครั้งนี้', water_previous: 'น้ำ: ครั้งก่อน', input_method: 'วิธีจด', ocr_batch_id: 'รหัสรูป OCR',
  electric_rate: 'ค่าไฟ/หน่วย', water_rate: 'ค่าน้ำ/หน่วย', bill_id: 'รหัสบิล', method: 'ช่องทางชำระ', paid_at: 'วันที่ชำระ',
  full_name: 'ชื่อ-นามสกุล', phone: 'เบอร์โทร', email: 'อีเมล', password: 'รหัสผ่าน', move_in_date: 'วันที่เข้าพัก',
  tenant_id: 'รหัสผู้เช่า', profile_id: 'รหัสบัญชี', title: 'หัวข้อ', description: 'รายละเอียด', priority: 'ความเร่งด่วน',
  request_id: 'รหัสแจ้งซ่อม', body: 'เนื้อหา', is_pinned: 'ปักหมุด', announcement_id: 'รหัสประกาศ',
}

const PROMPTS = [
  { icon: LayoutDashboard, text: 'สรุปภาพรวมหอพักตอนนี้' },
  { icon: Wallet, text: 'ห้องไหนบิลค้างชำระบ้าง' },
  { icon: Gauge, text: 'เดือนนี้ห้องไหนยังไม่จดมิเตอร์' },
  { icon: ReceiptText, text: 'ออกบิลทุกห้องของเดือนนี้' },
  { icon: Wrench, text: 'มีแจ้งซ่อมค้างอะไรบ้าง' },
  { icon: Megaphone, text: 'สร้างประกาศว่าพรุ่งนี้น้ำจะหยุดไหลช่วงบ่าย' },
]

const ATTACHMENT = /\s*\(ไฟล์แนบ: รูปมิเตอร์ image_path="[^"]*"\)/

export default function AgentChat() {
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const [pending, setPending] = useState<PendingToolCall[] | null>(null)
  const [input, setInput] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editedArgs, setEditedArgs] = useState<Record<string, Record<string, unknown>>>({})
  const [approved, setApproved] = useState<Record<string, boolean>>({})
  // Starts false to match the server-rendered markup exactly, then syncs from
  // localStorage in an effect (after hydration) — reading localStorage during
  // the initial render itself would make the client's first paint disagree
  // with the server's and trigger a hydration mismatch.
  const [sandbox, setSandbox] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setSandbox(localStorage.getItem('maliving_agent_sandbox') === '1')
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  function toggleSandbox() {
    setSandbox(prev => {
      const next = !prev
      localStorage.setItem('maliving_agent_sandbox', next ? '1' : '0')
      return next
    })
  }

  useEffect(() => {
    const list = listRef.current
    if (list && messages.length > 0) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages, pending, loading])

  function seedPendingState(pendingCalls: PendingToolCall[] | null) {
    if (!pendingCalls) {
      setEditedArgs({})
      setApproved({})
      return
    }
    const initArgs: Record<string, Record<string, unknown>> = {}
    const initApproved: Record<string, boolean> = {}
    for (const pc of pendingCalls) {
      initArgs[pc.id] = { ...pc.arguments }
      initApproved[pc.id] = true
    }
    setEditedArgs(initArgs)
    setApproved(initApproved)
  }

  async function sendToAgent(msgs: AgentMessage[]) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: msgs, sandbox }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'เกิดข้อผิดพลาด')
      setMessages(body.messages)
      setPending(body.pendingConfirmation)
      seedPendingState(body.pendingConfirmation)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  async function handleSend() {
    if (!input.trim() && !file) return
    setError(null)

    let content = input.trim()
    if (file) {
      setLoading(true)
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/admin/agent/upload', { method: 'POST', body: formData })
      const body = await res.json()
      if (!res.ok) {
        setError(body.error ?? 'อัปโหลดรูปไม่สำเร็จ')
        setLoading(false)
        return
      }
      content += `\n\n(ไฟล์แนบ: รูปมิเตอร์ image_path="${body.path}")`
    }

    const newMessages: AgentMessage[] = [...messages, { role: 'user', content }]
    setMessages(newMessages)
    setInput('')
    setFile(null)
    await sendToAgent(newMessages)
  }

  async function submitDecisions(decisions: { id: string; approved: boolean; arguments?: Record<string, unknown> }[]) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/agent/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, decisions, sandbox }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'เกิดข้อผิดพลาด')
      setMessages(body.messages)
      setPending(body.pendingConfirmation)
      seedPendingState(body.pendingConfirmation)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }

  function handleConfirm() {
    if (!pending) return
    submitDecisions(pending.map(pc => ({
      id: pc.id,
      approved: approved[pc.id] ?? true,
      arguments: editedArgs[pc.id] ?? pc.arguments,
    })))
  }

  function handleCancelAll() {
    if (!pending) return
    submitDecisions(pending.map(pc => ({ id: pc.id, approved: false })))
  }

  const visibleMessages = messages.filter(m => m.role === 'user' || (m.role === 'assistant' && m.content))
  const busy = loading || !!pending

  // ใส่ข้อความตัวอย่างลงช่องพิมพ์ ให้แก้ก่อนส่งได้
  function fillPrompt(text: string) {
    setInput(text)
    inputRef.current?.focus()
  }

  function newChat() {
    setMessages([])
    seedPendingState(null)
    setPending(null)
    setError(null)
    setInput('')
    setFile(null)
  }

  const avatar = (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-lp-orange-strong">
      <RobotMascot className="size-7" />
    </span>
  )

  return (
    <div className={`flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border bg-white shadow-lp ${sandbox ? 'border-[#7c5cc4]' : 'border-lp-line'}`}>
        <div className={`flex items-center gap-3 border-b px-4 py-3 ${sandbox ? 'border-[#ded3f5] bg-[#f5f1fd]' : 'border-lp-line bg-[#fff6ee]'}`}>
          {avatar}
          <div className="min-w-0 flex-1">
            <p className="font-bold truncate leading-tight text-lp-ink">ผู้ช่วย Maliving</p>
            <p className="truncate text-xs">{sandbox ? 'โหมดทดลอง: ไม่บันทึกลงระบบจริง' : loading ? 'กำลังคิด…' : 'พร้อมช่วย'}</p>
          </div>
          <button
            onClick={toggleSandbox}
            disabled={busy}
            role="switch"
            aria-checked={sandbox}
            title="โหมดทดลอง: จำลองการทำงาน ไม่กระทบข้อมูลจริง"
            className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-lp-line bg-white px-3 text-xs font-semibold disabled:opacity-50"
          >
            <FlaskConical size={14} aria-hidden className={sandbox ? 'text-[#6b46c1]' : ''} />
            <span className="hidden sm:inline">ทดลอง</span>
            <span className={`relative h-5 w-9 rounded-full transition-colors ${sandbox ? 'bg-[#6b46c1]' : 'bg-lp-line'}`}>
              <span className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform ${sandbox ? 'translate-x-4' : ''}`} />
            </span>
          </button>
          <button
            onClick={newChat}
            disabled={loading || messages.length === 0}
            aria-label="เริ่มแชทใหม่"
            title="เริ่มแชทใหม่"
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-lp-line bg-white transition-colors hover:border-lp-orange disabled:cursor-default disabled:opacity-40"
          >
            <MessageSquarePlus size={16} />
          </button>
        </div>

        <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-lp-bg/50 p-4 sm:p-5">
          {visibleMessages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span aria-hidden className="lp-rise grid size-20 place-items-center rounded-full bg-lp-orange-strong shadow-lp">
                <RobotMascot className="size-16" />
              </span>
              <p className="mt-4 text-xl font-bold text-lp-ink">ให้ช่วยอะไรดี</p>
              <p className="mt-1 text-sm">พิมพ์เป็นภาษาไทยได้เลย หรือเลือกจากตัวอย่างด้านล่าง</p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#dcefe3] px-3 py-1.5 text-xs text-[#1f6b47]">
                <ShieldCheck size={14} aria-hidden /> อะไรที่แก้ไขข้อมูลจริง จะให้กดยืนยันก่อนทุกครั้ง
              </p>
            </div>
          )}
          {visibleMessages.map((m, i) => {
            const mine = m.role === 'user'
            const text = m.content ?? ''
            return (
              <div key={i} className={`lp-rise flex items-end gap-2 ${mine ? 'justify-end' : ''}`}>
                {!mine && avatar}
                <div
                  className={`max-w-[80%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 text-sm ${
                    mine ? 'rounded-br-md bg-lp-orange-strong text-white' : 'rounded-bl-md border border-lp-line bg-white text-lp-ink'
                  }`}
                >
                  {text.replace(ATTACHMENT, '')}
                  {ATTACHMENT.test(text) && (
                    <span className="mt-1 flex items-center gap-1.5 text-xs opacity-80"><ImageIcon size={12} aria-hidden /> แนบรูปมิเตอร์</span>
                  )}
                </div>
              </div>
            )
          })}
          {loading && (
            <div role="status" className="flex items-end gap-2">
              {avatar}
              <div className="flex gap-1 rounded-3xl rounded-bl-md border border-lp-line bg-white px-4 py-3.5">
                <span className="sr-only">กำลังคิด</span>
                {[0, 150, 300].map(delay => (
                  <span key={delay} className="size-2 animate-bounce rounded-full bg-lp-orange" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </div>
            </div>
          )}
          {error && <p role="alert" className="rounded-2xl bg-[#fdecec] px-4 py-2.5 text-sm text-[#b02222]">{error}</p>}
        </div>

        {pending && pending.length > 0 && (
          <div className={`max-h-[55%] space-y-3 overflow-y-auto border-t p-4 ${sandbox ? 'border-[#ded3f5] bg-[#f5f1fd]' : 'border-[#ffdcc0] bg-[#fff6ee]'}`}>
            <p className={`flex items-center gap-1.5 text-sm font-bold ${sandbox ? 'text-[#553399]' : 'text-lp-orange-strong'}`}>
              <ShieldCheck size={16} aria-hidden />
              {sandbox ? 'รอยืนยัน (โหมดทดลอง จะไม่บันทึกจริง)' : 'ตรวจดูก่อนยืนยัน ยังไม่ได้บันทึก'}
            </p>
            {pending.map(pc => (
              <ConfirmCard
                key={pc.id}
                call={pc}
                args={editedArgs[pc.id] ?? pc.arguments}
                sandbox={sandbox}
                onChange={(key, value) =>
                  setEditedArgs(prev => ({ ...prev, [pc.id]: { ...prev[pc.id], [key]: value } }))
                }
              />
            ))}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={handleCancelAll}
                disabled={loading}
                className="min-h-11 cursor-pointer rounded-full border border-lp-line bg-white px-5 text-sm font-semibold text-lp-ink transition-colors hover:border-lp-orange disabled:opacity-60"
              >
                ยกเลิกทั้งหมด
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className={`min-h-11 cursor-pointer rounded-full px-6 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                  sandbox ? 'bg-[#6b46c1] hover:bg-[#553399]' : 'bg-lp-orange-strong hover:bg-[#8f4009]'
                }`}
              >
                {sandbox ? 'ยืนยัน (จำลอง)' : 'ยืนยันทั้งหมด'}
              </button>
            </div>
          </div>
        )}

        <div className="border-t border-lp-line p-3">
          {!pending && (
            <div role="group" aria-label="ตัวอย่างคำสั่ง" className="mb-2 flex gap-2 overflow-x-auto sm:flex-wrap">
              {PROMPTS.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  onClick={() => fillPrompt(text)}
                  disabled={busy}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-lp-line bg-white px-3.5 py-2 text-xs text-lp-ink transition-colors hover:border-lp-orange hover:bg-lp-peach/50 disabled:opacity-50"
                >
                  <Icon size={14} aria-hidden className="text-lp-orange-strong" />
                  {text}
                </button>
              ))}
            </div>
          )}
          {file && (
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-lp-peach px-3 py-1.5 text-xs font-medium text-lp-orange-strong">
              <ImageIcon size={12} aria-hidden /> {file.name}
              <button aria-label="เอารูปออก" className="cursor-pointer" onClick={() => setFile(null)}>
                <X size={12} />
              </button>
            </div>
          )}
          <div className="flex items-end gap-2 rounded-3xl border border-lp-line bg-white p-1.5 focus-within:border-lp-orange focus-within:ring-4 focus-within:ring-lp-peach">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              aria-label="แนบรูปมิเตอร์"
              title="แนบรูปมิเตอร์"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-lp-peach hover:text-lp-orange-strong disabled:opacity-50"
            >
              <Paperclip size={18} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => {
                setFile(e.target.files?.[0] ?? null)
                e.target.value = ''
              }}
            />
            <textarea
              ref={inputRef}
              aria-label="ข้อความถึงผู้ช่วย"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              disabled={busy}
              rows={1}
              placeholder={pending ? 'ยืนยันรายการด้านบนก่อนคุยต่อ' : 'พิมพ์คำสั่ง เช่น ออกบิลทุกห้องเดือนนี้…'}
              className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2.5 text-sm text-lp-ink outline-none disabled:opacity-60"
            />
            <button
              onClick={handleSend}
              disabled={busy || (!input.trim() && !file)}
              aria-label="ส่ง"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-lp-orange-strong text-white transition-colors hover:bg-[#8f4009] disabled:cursor-default disabled:opacity-40"
            >
              <Send size={17} />
            </button>
          </div>
        </div>
    </div>
  )
}

function ConfirmCard({
  call,
  args,
  sandbox,
  onChange,
}: {
  call: PendingToolCall
  args: Record<string, unknown>
  sandbox: boolean
  onChange: (key: string, value: unknown) => void
}) {
  const label = TOOL_LABELS[call.name] ?? call.name
  const dangerous = DANGEROUS_TOOLS.has(call.name)

  // Bulk tools (currently just save_meter_readings_bulk) carry an array-of-objects
  // "readings" field — that renders as a small editable table instead of the flat
  // key/value grid every other tool's scalar args use.
  const readings = Array.isArray(args.readings) ? (args.readings as Record<string, unknown>[]) : null
  const scalarEntries = Object.entries(args).filter(([key]) => key !== 'readings')

  function updateReading(index: number, field: string, value: unknown) {
    if (!readings) return
    onChange('readings', readings.map((r, i) => (i === index ? { ...r, [field]: value } : r)))
  }

  return (
    <div className={`rounded-2xl border bg-white p-4 ${sandbox ? 'border-[#ded3f5]' : dangerous ? 'border-[#f0a8a8]' : 'border-lp-line'}`}>
      <div className="flex items-center gap-2 mb-3">
        {sandbox ? (
          <FlaskConical size={14} className="text-[#6b46c1]" />
        ) : dangerous ? (
          <AlertTriangle size={14} className="text-[#b02222]" />
        ) : null}
        <p className={`text-sm font-bold ${sandbox ? 'text-[#553399]' : dangerous ? 'text-[#b02222]' : 'text-lp-ink'}`}>
          {label}
          {sandbox && <span className="text-xs font-medium text-[#6b46c1]"> (จำลอง)</span>}
          {readings && <span className="text-xs font-medium text-lp-body"> · {readings.length} ห้อง</span>}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {scalarEntries.map(([key, value]) => (
          <label key={key} className={`text-xs ${key === 'body' || key === 'description' ? 'col-span-2' : ''}`}>
            <span className="mb-1 block">{FIELD_LABELS[key] ?? key}</span>
            {typeof value === 'boolean' ? (
              <select value={String(value)} onChange={e => onChange(key, e.target.value === 'true')} className={cellClass}>
                <option value="true">ใช่</option>
                <option value="false">ไม่ใช่</option>
              </select>
            ) : (
              <input
                value={value == null ? '' : String(value)}
                onChange={e => onChange(key, typeof value === 'number' ? Number(e.target.value) : e.target.value)}
                className={cellClass}
              />
            )}
          </label>
        ))}
      </div>

      {readings && (
        <div className="mt-3 -mx-1 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-lp-body">
                <th className="text-left px-1 pb-1.5">ห้อง</th>
                <th className="text-left px-1 pb-1.5">ไฟ ก่อน</th>
                <th className="text-left px-1 pb-1.5">ไฟ หลัง</th>
                <th className="text-left px-1 pb-1.5">น้ำ ก่อน</th>
                <th className="text-left px-1 pb-1.5">น้ำ หลัง</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r, i) => (
                <tr key={i}>
                  <td className="px-1 py-0.5 font-semibold text-lp-ink whitespace-nowrap">{String(r.room_number ?? '—')}</td>
                  {(['electric_previous', 'electric_current', 'water_previous', 'water_current'] as const).map(field => (
                    <td key={field} className="px-1 py-0.5">
                      <input
                        value={r[field] == null ? '' : String(r[field])}
                        onChange={e => updateReading(i, field, Number(e.target.value))}
                        className="h-8 w-16 rounded-lg border border-lp-line bg-white px-1.5 text-xs text-lp-ink outline-none focus:border-lp-orange"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const cellClass = 'h-9 w-full rounded-lg border border-lp-line bg-white px-2.5 text-sm text-lp-ink outline-none focus:border-lp-orange'
