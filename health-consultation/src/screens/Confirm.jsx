import { useEffect, useState } from 'react'
import { ANY_TRAINER, bookingSettings as s, describeConcern, storeBrand, storeById, trainerName } from '../data/index.js'
import { applicationText, bookingMode, contactMethods, formatDate, submitBooking } from '../services/booking.js'
import { lineUrl } from '../services/line.js'
import { mailUrl } from '../services/mail.js'
import { track, EVENTS } from '../services/analytics.js'
import { Button, DemoNote } from '../components/ui.jsx'
import { emptyForm } from '../App.jsx'
import { validate } from './Booking.jsx'

export const Summary = ({ rows }) => (
  <dl className="rounded-[24px] bg-ivory px-6 py-2 shadow-soft">
    {rows.filter(([, v]) => v).map(([k, v]) => (
      <div key={k} className="border-b border-sand py-4 last:border-0"><dt className="text-[15px] text-sub">{k}</dt><dd className="mt-0.5 leading-relaxed font-medium whitespace-pre-line">{v}</dd></div>
    ))}
  </dl>
)

export default function Confirm({ form, setForm, concernId, setConcernId, setResult, replace, back }) {
  const [state, setState] = useState('ready')
  const valid = Object.keys(validate(form)).length === 0
  useEffect(() => { if (!valid && state === 'ready') replace('booking') }, [])
  if (!valid) return null

  const c = describeConcern(concernId, form.ownConcern)
  const method = contactMethods.find((m) => m.id === form.contact)
  const meet = s.meets.find((m) => m.id === form.meet)
  // オンラインのときは、前に選んだ店舗が残っていても使いません
  const store = form.meet === 'store' ? storeById(form.storeId) : null
  const place = store && `${storeBrand} ${store.name}`
  const trainer = trainerName(form.trainerId || ANY_TRAINER)
  const when = `${formatDate(form.date)} ${form.time}から 約${s.durationMinutes}分`

  const text = applicationText([
    ['相談のしかた', meet.place], ['店舗', place], ['希望日時', when], ['担当', trainer], ['相談内容', c ? `${c.category}／${c.text}` : '当日お話しします'],
    ['伝えておきたいこと', form.message.trim()], ['お名前', form.name.trim()], ['連絡方法', [method.label, form.contactValue.trim()].filter(Boolean).join(' ')],
  ])

  const finish = (url = '') => {
    track(EVENTS.complete)
    setResult({ mode: bookingMode, text, url })
    replace('done')
    // 入力欄の内容は、申し込んだ時点で消します
    setForm(emptyForm); setConcernId('')
  }
  const submit = async () => {
    setState('sending')
    try {
      await submitBooking({
        meet: form.meet, storeId: store?.id ?? '', date: form.date, time: form.time, trainerId: form.trainerId || ANY_TRAINER, concernId, ownConcern: form.ownConcern.trim(),
        name: form.name.trim(), contact: form.contact, contactValue: form.contactValue.trim(), message: form.message.trim(),
      })
      finish()
    } catch { setState('error') }
  }

  return (
    <div className="wrap pt-10">
      <h1 tabIndex={-1} className="text-[29px] leading-[1.5]">内容をご確認ください</h1>
      <div className="mt-6"><Summary rows={[
        ['相談のしかた', [meet.place, meet.note].filter(Boolean).join('\n')], ['店舗', [place, store?.address].filter(Boolean).join('\n')], ['日時', when], ['担当', trainer],
        ['ご相談内容', c ? `${c.category}\n${c.text}` : '当日お話を伺います'], ['伝えておきたいこと', form.message.trim()],
        ['お名前', `${form.name.trim()} 様`], ['ご連絡方法', [method.label, form.contactValue.trim()].filter(Boolean).join('\n')], ['相談料金', s.price],
      ]} /></div>
      <div className="mt-7 grid gap-3">
        {bookingMode === 'demo' && <DemoNote>次へ進んでも、申し込みは送信されません。入力内容はどこにも送られません。</DemoNote>}
        {bookingMode === 'url' && <><Button href={s.externalUrl}>予約ページで日時を確定する</Button><p className="text-[16px] text-sub">外部の予約ページが開きます。予約は、そちらで完了したときに成立します。</p></>}
        {bookingMode === 'line' && <><Button href={lineUrl(text)} onClick={() => setTimeout(() => finish(lineUrl(text)), 300)}>この日時で申し込む</Button><p className="text-[16px] text-sub">公式LINEのトークが開きます。文章はそのままで、送信ボタンを押してください。</p></>}
        {bookingMode === 'mail' && <><Button href={mailUrl(text)} onClick={() => setTimeout(() => finish(mailUrl(text)), 300)}>メールで申し込む</Button><p className="text-[16px] text-sub">内容の入ったメールが開きます。文章はそのままで、送信ボタンを押してください。</p></>}
        {['demo', 'api'].includes(bookingMode) && <Button disabled={state === 'sending'} onClick={submit}>{state === 'sending' ? '送信しています' : bookingMode === 'demo' ? 'この日時で申し込む（デモ）' : 'この日時で申し込む'}</Button>}
        {state === 'error' && <p role="alert" className="font-medium text-[#8f3d22]">送信できませんでした。申し込みはまだ届いていません。通信環境を確認して、もう一度お試しください。</p>}
        <Button variant="line" arrow={false} onClick={() => back('booking')}>内容を修正する</Button>
      </div>
    </div>
  )
}
