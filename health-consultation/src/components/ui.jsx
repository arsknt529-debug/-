import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, House, Phone, Stethoscope } from 'lucide-react'
import { brandSettings, contactSettings } from '../data/index.js'

export function Button({ children, variant = 'main', arrow = variant === 'main' || variant === 'light', className = '', href, ...rest }) {
  const look = {
    main: 'bg-deep text-ivory shadow-soft hover:bg-[#454c34]',
    light: 'bg-ivory text-deep hover:bg-white',
    line: 'border border-deep/60 bg-ivory text-deep hover:bg-white',
  }[variant]
  const cls = `press flex min-h-[60px] w-full items-center justify-center gap-3 rounded-[20px] px-5 py-3 text-center text-[18px] leading-snug font-medium disabled:opacity-60 ${look} ${className}`
  const body = <><span>{children}</span>{arrow && <ArrowRight size={20} strokeWidth={1.5} className="shrink-0" aria-hidden />}</>
  return href
    ? <a href={href} target="_blank" rel="noreferrer" className={cls} {...rest}>{body}</a>
    : <button type="button" className={cls} {...rest}>{body}</button>
}

export const TextButton = ({ children, className = '', ...rest }) => (
  <button type="button" className={`press min-h-12 px-2 text-[16px] text-deep underline decoration-deep/40 underline-offset-[6px] ${className}`} {...rest}>{children}</button>
)

// 罫線で区切った、押しやすい一覧
export function LinkRow({ children, sub, selected, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-current={selected || undefined}
      className={`press flex min-h-[68px] w-full items-center gap-4 rounded-2xl px-5 py-3.5 text-left leading-relaxed ${selected ? 'bg-deep text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}>
      <span className="grow">{children}{(sub || selected) && <span className={`block text-[14px] ${selected ? 'text-ivory/90' : 'text-sub'}`}>{selected ? '先ほど選んだお悩み' : sub}</span>}</span>
      <ChevronRight size={20} strokeWidth={1.4} className={`shrink-0 ${selected ? '' : 'text-terra'}`} aria-hidden />
    </button>
  )
}

const STEPS = ['お悩み', 'アドバイス', 'トレーナー', 'ご予約']
export function TopBar({ step, onBack, onHome }) {
  return (
    <header className="sticky top-0 z-20 border-b border-sand bg-base pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-14 max-w-[42rem] items-center justify-between px-1.5">
        <button type="button" onClick={onBack} className="press flex h-12 min-w-20 items-center gap-1.5 rounded-xl px-2.5 text-[16px]"><ArrowLeft size={20} strokeWidth={1.5} aria-hidden />戻る</button>
        <span className="font-serif text-[14px] font-semibold tracking-normal whitespace-nowrap max-[350px]:hidden">{brandSettings.company}</span>
        <button type="button" onClick={onHome} className="press flex h-12 min-w-20 items-center justify-end gap-1.5 rounded-xl px-2.5 text-[16px]"><House size={19} strokeWidth={1.5} aria-hidden />トップ</button>
      </div>
      <ol aria-label="現在の位置" className="mx-auto grid max-w-[42rem] grid-cols-4 gap-1.5 px-5 pb-2">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i + 1 === step ? 'step' : undefined}
            className={`border-t-[3px] pt-1 text-[14px] leading-snug whitespace-nowrap tracking-normal max-[350px]:text-[12.5px] ${i + 1 <= step ? 'border-olive' : 'border-sand'} ${i + 1 === step ? 'font-bold' : 'text-sub'}`}>{s}</li>
        ))}
      </ol>
    </header>
  )
}

// 本文中の相談ボタンと冒頭の絵・トレーナー欄（data-cta）が見えている間は、固定ボタンを隠します
export function StickyCta({ onClick, routeId }) {
  const [hidden, setHidden] = useState(true)
  useEffect(() => {
    const seen = new Set()
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
      setHidden(seen.size > 0)
    })
    document.querySelectorAll('[data-cta]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [routeId])
  return (
    <div inert={hidden} className={`fixed inset-x-0 bottom-0 z-10 border-t border-sand bg-base px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${hidden ? 'translate-y-full' : ''}`}>
      <button type="button" onClick={onClick} className="press mx-auto flex min-h-[52px] w-full max-w-md items-center justify-center gap-2.5 rounded-2xl bg-deep px-4 text-[17px] font-medium text-ivory">
        15分無料で相談する<ArrowRight size={18} strokeWidth={1.5} aria-hidden />
      </button>
    </div>
  )
}

export const DemoNote = ({ children, className = '' }) => (
  <p className={`rounded-2xl border border-dashed border-terra bg-ivory px-4 py-3 text-[15px] leading-relaxed ${className}`}>
    <strong className="mr-2 inline-block rounded-md bg-[#8d573b] px-2 py-0.5 text-[13px] leading-normal font-medium text-ivory">デモ</strong>{children}
  </p>
)

export const Tel = ({ number, children }) => (
  <a href={`tel:${encodeURIComponent(number.replaceAll('-', ''))}`} className="press flex min-h-14 items-center gap-3 rounded-2xl border border-[#8d573b]/50 bg-ivory px-4 py-2 leading-snug">
    <Phone size={20} strokeWidth={1.5} className="shrink-0 text-[#8d573b]" aria-hidden />
    <span><b className="text-[19px]">{number}</b><span className="block text-[14px] text-sub">{children}</span></span>
  </a>
)

export function MedicalNote({ urgent, title, children, live }) {
  const e = contactSettings.emergency
  return (
    <section role={live ? 'alert' : undefined} className="rounded-[20px] bg-[#f3e2d6] p-5">
      <h2 className="flex items-center gap-2.5 text-[19px] leading-snug"><Stethoscope size={22} strokeWidth={1.4} className="shrink-0 text-[#8d573b]" aria-hidden />{title ?? (urgent ? 'ご相談より先に、医療機関へ' : '受診をおすすめするとき')}</h2>
      <p className="mt-2.5 text-[16px]">{children}</p>
      {urgent && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Tel number={e.ambulance}>緊急のとき（救急車）</Tel>
          <Tel number={e.consult}>迷うとき：{e.consultLabel}</Tel>
        </div>
      )}
    </section>
  )
}

export const En = ({ children, className = '' }) => (
  <p lang="en" className={`font-en text-[16px] font-semibold tracking-[0.16em] text-[#8d573b] ${className}`}>{children}</p>
)
