import { useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { ANY_TRAINER, bookingSettings as s, brandSettings, describeConcern, storeBrand, storeById, stores, trainerById, trainerName } from '../data/index.js'
import { bookingMode, contactOf, formatDate, dateRange, fromKey, getSlots, isOpen, methodsFor, toKey, WEEK } from '../services/booking.js'
import { checkText } from '../services/safety.js'
import { Button, DemoNote, En, PhoneContact, SafetyAlert, TextButton } from '../components/ui.jsx'
import { meetIcons } from '../components/MeetChoice.jsx'
import { CafeScene, Photo } from '../components/Scenes.jsx'

function Calendar({ value, onChange }) {
  const { first, last } = dateRange()
  const [month, setMonth] = useState(() => { const d = value ? fromKey(value) : first; return new Date(d.getFullYear(), d.getMonth(), 1) })
  const y = month.getFullYear(), m = month.getMonth()
  const move = (n) => setMonth(new Date(y, m + n, 1))
  const days = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1))
  const nav = 'press grid size-12 place-items-center rounded-full disabled:opacity-25'
  return (
    <div className="rounded-[24px] bg-ivory pt-2 pb-4 shadow-soft min-[360px]:px-2 sm:px-5">
      <div className="flex items-center justify-between">
        <button type="button" className={nav} disabled={new Date(y, m, 1) <= first} onClick={() => move(-1)} aria-label="前の月"><ChevronLeft strokeWidth={1.4} /></button>
        <p className="font-serif text-[19px] font-semibold" aria-live="polite">{y}年{m + 1}月</p>
        <button type="button" className={nav} disabled={new Date(y, m + 1, 1) > last} onClick={() => move(1)} aria-label="次の月"><ChevronRight strokeWidth={1.4} /></button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {WEEK.map((w) => <span key={w} aria-hidden className="py-1.5 text-[14px] text-sub">{w}</span>)}
        {days.map((d, i) => {
          const key = toKey(d), on = key === value, open = isOpen(d)
          return (
            <button key={key} type="button" disabled={!open} aria-pressed={on} aria-label={`${formatDate(key)}${open ? '' : ' 選択できません'}`}
              style={i ? undefined : { gridColumnStart: d.getDay() + 1 }} onClick={() => onChange(key)}
              className={`press mx-auto grid h-12 w-full max-w-12 place-items-center rounded-2xl text-[18px] tracking-normal ${on ? 'bg-deep font-bold text-ivory' : open ? 'font-medium hover:bg-sand' : 'text-[#b5aa9c]'}`}>{d.getDate()}</button>
          )
        })}
      </div>
    </div>
  )
}

const H = ({ children, tag, id }) => (
  <h2 id={id} className="flex flex-wrap items-center gap-x-3 text-[21px] leading-normal">{children}{tag && <span className="rounded-md bg-sand px-2 py-0.5 font-sans text-[14px] font-medium">{tag}</span>}</h2>
)
const Err = ({ id, children }) => children ? <p id={id} role="alert" className="mt-2 text-[16px] font-medium text-[#8f3d22]">{children}</p> : null

export function validate(f) {
  const e = {}
  if (!s.meets.some((m) => m.id === f.meet)) e.meet = '相談のしかたを選んでください。'
  if (f.meet === 'store' && !storeById(f.storeId)) e.store = '店舗を選んでください。'
  if (!f.date) e.date = '日にちを選んでください。'
  else if (!isOpen(fromKey(f.date))) e.date = 'この日は選べなくなりました。別の日にちを選んでください。'
  if (!f.time) e.time = '時間を選んでください。'
  if (!f.name.trim()) e.name = 'お名前を入力してください。'
  const contact = contactOf(f)?.id
  if (!contact) e.contact = 'ご連絡方法を選んでください。'
  if (contact === 'phone' && !/^0\d{9,10}$/.test(f.contactValue.normalize('NFKC').replace(/[^\d]/g, ''))) e.contactValue = 'お電話番号を、0から始まる10〜11桁で入力してください。'
  if (contact === 'email' && !/^\S+@\S+\.\S+$/.test(f.contactValue.trim())) e.contactValue = 'メールアドレスをご確認ください。'
  if (!f.consent) e.consent = '個人情報の取り扱いをご確認のうえ、チェックを入れてください。'
  return e
}
const ORDER = ['meet', 'store', 'date', 'time', 'name', 'contact', 'contactValue', 'consent']

export default function Booking({ form, update, concernId, setConcernId, go }) {
  const [tried, setTried] = useState(false)
  const formRef = useRef(null)
  const errors = tried ? validate(form) : {}
  const concern = describeConcern(concernId, form.ownConcern)
  const trainer = trainerById(form.trainerId)
  const meet = s.meets.find((m) => m.id === form.meet), online = form.meet === 'online'
  const elsewhere = form.storeId && trainer?.storeIds.length > 0 && !trainer.storeIds.includes(form.storeId)
  const methods = methodsFor(form.meet), method = contactOf(form)
  // 連絡方法が変わるときは、電話番号などの前の入力を残しません
  const setMeet = (id) => update({ meet: id, ...(contactOf({ ...form, meet: id })?.id !== method?.id && { contactValue: '' }) })
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const show = (el) => el?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })

  const next = () => {
    const e = validate(form)
    const first = ORDER.find((k) => e[k])
    if (!first) return go('confirm')
    setTried(true)
    const el = document.getElementById(`f-${first}`)
    show(el)
    if (el?.matches('input')) el.focus({ preventScroll: true })
  }

  return (
    <>
      <div className="wrap pt-10">
        <En>FREE COUNSELING</En>
        <h1 tabIndex={-1} className="mt-2 text-[31px] leading-[1.5]">15分だけ、<br />あなたの健康のために。</h1>
        <p className="mt-5">健康について、誰かに相談できる場所がある。<br />そんな地域を、私たちは目指しています。</p>
        <Button variant="line" arrow={false} className="mt-6" onClick={() => show(formRef.current)}>すぐに日時を選ぶ</Button>
        <PhoneContact className="mt-3" />

        <h2 className="mt-11 text-[21px]">15分間でできること</h2>
        <ul className="mt-3 grid gap-2.5">
          {s.canDo.map((t) => <li key={t} className="flex gap-3"><Check size={20} strokeWidth={1.6} className="mt-1.5 shrink-0 text-olive" aria-hidden />{t}</li>)}
        </ul>
        <dl className="mt-8 border-t border-[#d3c4ae] text-[16px]">
          {s.overview.map(([k, v]) => <div key={k} className="grid grid-cols-[5.5rem_1fr] border-b border-[#d3c4ae] py-3"><dt className="text-sub">{k}</dt><dd className="font-medium">{v}</dd></div>)}
        </dl>
        <p className="mt-8 font-serif text-[21px] leading-[1.8] font-medium text-deep">相談だけでも、<wbr />もちろん大丈夫です。</p>
      </div>

      <section className="mt-12 bg-sand">
        <Photo photo={brandSettings.photos.cafe} fallback={CafeScene} className="mx-auto aspect-square max-w-[42rem] sm:aspect-[4/3]" />
        <div className="wrap py-9">
          <h2 className="text-[23px] leading-[1.6]">カフェで過ごすような<wbr />気軽さで。</h2>
          <p className="mt-3">運動のこと。食事のこと。<br />これからの身体のこと。</p>
          <p className="mt-3">肩の力を抜いて、<br />ゆっくりお話ししませんか？</p>
          <p className="mt-3 text-[16px] text-sub">沼津米山の店舗には、ウェルネスカフェを併設しています。</p>
        </div>
      </section>

      <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); next() }} className="wrap grid scroll-mt-28 gap-11 pt-12">
        {bookingMode === 'demo' && <DemoNote>この画面はデモです。実際の空き状況は反映されておらず、申し込みは送信されません。</DemoNote>}

        <section id="f-meet" className="scroll-mt-28">
          <H>相談のしかた</H>
          <div role="group" aria-label="相談のしかた" className="mt-4 grid grid-cols-2 gap-2.5">
            {s.meets.map((m) => {
              const Icon = meetIcons[m.id]
              return (
                <button key={m.id} type="button" aria-pressed={form.meet === m.id} onClick={() => setMeet(m.id)}
                  className={`press flex min-h-[64px] items-center justify-center gap-2 rounded-2xl px-2 py-2 text-[17px] leading-snug tracking-normal ${form.meet === m.id ? 'bg-deep font-bold text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}><Icon size={20} strokeWidth={1.5} className="shrink-0" aria-hidden />{m.label}</button>
              )
            })}
          </div>
          {meet?.note && <p role="status" className="mt-3 text-[16px] text-sub">{meet.note}</p>}
          <Err>{errors.meet}</Err>
        </section>

        {form.meet === 'store' && <section id="f-store" className="enter scroll-mt-28">
          <H>ご希望の店舗</H>
          <p className="mt-1 text-[16px] text-sub">{storeBrand}の{stores.length}店舗から、通いやすい場所をお選びください。</p>
          <div role="group" aria-label="ご希望の店舗" className="mt-4 grid grid-cols-2 gap-2.5">
            {stores.map((st) => (
              <button key={st.id} type="button" aria-pressed={form.storeId === st.id} onClick={() => update({ storeId: st.id })}
                className={`press min-h-[64px] rounded-2xl px-2 py-2 text-[17px] leading-snug tracking-normal ${form.storeId === st.id ? 'bg-deep font-bold text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}>{st.name}</button>
            ))}
          </div>
          {storeById(form.storeId)?.address && <p className="mt-3 text-[16px] text-sub">所在地：{storeById(form.storeId).address}</p>}
          {elsewhere && <p role="status" className="mt-3 rounded-2xl bg-sand px-4 py-3 text-[16px]">{trainer.name}トレーナーの在籍は、{trainer.storeIds.map((id) => storeById(id).name).join('、')}です。この店舗では、担当が変わる場合があります。</p>}
          <Err>{errors.store}</Err>
        </section>}

        <section id="f-date" className="scroll-mt-28">
          <H>ご希望の日にち</H>
          <p className="mt-2 text-[16px] text-sub">{online ? s.dateNoteOnline : s.dateNote}</p>
          <div className="mt-4"><Calendar value={form.date} onChange={(date) => update({ date })} /></div>
          <Err>{errors.date}</Err>
        </section>

        <section id="f-time" className="scroll-mt-28">
          <H>ご希望の時間</H>
          <p className="mt-1 text-[16px] text-sub">{form.date ? `${formatDate(form.date)}の時間です。` : '先に日にちを選んでください。'}</p>
          {form.date && getSlots().map((g) => (
            <div key={g.label} role="group" aria-label={g.label} className="mt-4">
              <p className="text-[15px] text-sub">{g.label}</p>
              <div className="mt-1.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {g.times.map((t) => (
                  <button key={t} type="button" aria-pressed={form.time === t} onClick={() => update({ time: t })}
                    className={`press min-h-[52px] rounded-2xl text-[18px] tracking-normal ${form.time === t ? 'bg-deep font-bold text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}>{t}</button>
                ))}
              </div>
            </div>
          ))}
          <Err>{errors.time}</Err>
        </section>

        <section>
          <H>担当とご相談内容</H>
          <div className="mt-4 rounded-[20px] bg-ivory p-5 shadow-soft">
            <p className="text-[15px] text-sub">担当</p>
            <p className="font-medium">{trainerName(form.trainerId || ANY_TRAINER)}</p>
            <TextButton className="-ml-2" onClick={() => go('trainer')}>担当を選び直す</TextButton>
            <p className="mt-3 border-t border-sand pt-4 text-[15px] text-sub">{concern?.category ?? 'ご相談内容'}</p>
            <p className="font-medium whitespace-pre-line">{concern?.text ?? '当日お話を伺います'}</p>
            <div className="flex flex-wrap gap-x-3">
              <TextButton className="-ml-2" onClick={() => go('')}>{concern ? '悩みを選び直す' : '悩みを選ぶ'}</TextButton>
              {concern && <TextButton onClick={() => { setConcernId(''); update({ ownConcern: '' }) }}>内容を伝えない</TextButton>}
            </div>
          </div>
          <label htmlFor="message" className="mt-6 block font-medium">伝えておきたいこと<span className="ml-2 text-[15px] font-normal text-sub">書かなくても大丈夫です</span></label>
          <textarea id="message" rows={4} maxLength={500} value={form.message} onChange={(e) => update({ message: e.target.value })} className="field mt-2" placeholder="例：運動が苦手なので、少し緊張しています。" />
          <SafetyAlert kind={checkText(form.message)} />
          <p className="mt-3 text-[15px] leading-relaxed text-sub">カウンセリングは、医療行為や診断を行うものではありません。症状や検査結果に不安がある場合は、医療機関にご相談ください。</p>
        </section>

        <section>
          <label htmlFor="f-name" className="block font-serif text-[21px] font-semibold">お名前</label>
          <p className="text-[16px] text-sub">ニックネームや名字だけでもかまいません。</p>
          <input id="f-name" value={form.name} onChange={(e) => update({ name: e.target.value })} maxLength={40} autoComplete="name" aria-invalid={!!errors.name} aria-describedby="e-name" className="field mt-3 scroll-mt-52" placeholder="例：米山" />
          <Err id="e-name">{errors.name}</Err>
        </section>

        <fieldset id="f-contact" className="scroll-mt-28">
          <legend className="font-serif text-[21px] font-semibold">{online ? '参加用リンクの送り先' : 'ご連絡方法'}</legend>
          {online && <p className="mt-1 text-[16px] text-sub">Google Meetのリンクをお送りします。お申し込みのメールを送るのと同じアドレスをご入力ください。</p>}
          {methods.length > 1 && <div className={`mt-3 grid gap-2.5 ${methods.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {methods.map((c) => (
              <label key={c.id} className={`press relative grid min-h-14 cursor-pointer place-items-center rounded-2xl text-[16px] tracking-normal has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-terra ${form.contact === c.id ? 'bg-deep font-bold text-ivory' : 'bg-ivory shadow-soft'}`}>
                <input id={`contact-${c.id}`} type="radio" name="contact" className="absolute inset-0 opacity-0" checked={form.contact === c.id} onChange={() => update({ contact: c.id, contactValue: '' })} />{c.label}
              </label>
            ))}
          </div>}
          <Err>{errors.contact}</Err>
          {method?.note && <p className="mt-3 text-[16px] text-sub">{method.note}</p>}
          {method?.field && (
            <div className="mt-5">
              <label htmlFor="f-contactValue" className="block font-medium">{method.field}</label>
              <input id="f-contactValue" key={method.id} type={method.type} autoComplete={method.autoComplete} placeholder={method.placeholder} value={form.contactValue} onChange={(e) => update({ contactValue: e.target.value })} maxLength={100} aria-invalid={!!errors.contactValue} aria-describedby="e-contact" className="field mt-2 scroll-mt-44" />
              <Err id="e-contact">{errors.contactValue}</Err>
            </div>
          )}
        </fieldset>

        <section id="f-consent" className="scroll-mt-28">
          <H>個人情報の取り扱い</H>
          <ul className="mt-3 grid gap-1.5 text-[16px]">{s.privacySummary.map((t) => <li key={t} className="flex gap-2.5"><span aria-hidden className="mt-3.5 h-px w-3 shrink-0 bg-ink" />{t}</li>)}</ul>
          {s.privacyUrl && <a href={s.privacyUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-12 items-center text-deep underline underline-offset-4">プライバシーポリシーを読む</a>}
          <label className="mt-4 flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl bg-ivory px-4 py-3 shadow-soft">
            <input id="consent" type="checkbox" checked={form.consent} onChange={(e) => update({ consent: e.target.checked })} className="size-6 shrink-0 accent-deep" />内容を確認し、同意します
          </label>
          <Err>{errors.consent}</Err>
        </section>

        <div>
          <button type="submit" className="press min-h-[60px] w-full rounded-[20px] bg-deep px-5 text-[18px] font-medium text-ivory shadow-soft">入力内容を確認する</button>
          {Object.keys(errors).length > 0 && <p className="mt-3 text-center text-[16px] font-medium text-[#8f3d22]">まだ入力が必要なところがあります。</p>}
        </div>
      </form>
    </>
  )
}
