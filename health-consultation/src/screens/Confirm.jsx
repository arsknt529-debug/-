import { useEffect, useState } from 'react'
import { ANY_TRAINER, bookingSettings as s, describeConcern, storeBrand, storeById, trainerName } from '../data/index.js'
import { formatDate, submitBooking } from '../services/booking.js'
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

export default function Confirm({ form, setForm, concernId, setConcernId, setQuestion, setResult, replace, back }) {
  const [state, setState] = useState('ready')
  const valid = Object.keys(validate(form)).length === 0
  useEffect(() => { if (!valid && state === 'ready') replace('booking') }, [])
  if (!valid) return null

  const c = describeConcern(concernId)
  const method = s.contactMethods.find((m) => m.id === form.contact)
  const store = storeById(form.storeId)
  const place = `${storeBrand} ${store.name}`
  const trainer = trainerName(form.trainerId || ANY_TRAINER)
  const when = `${formatDate(form.date)} ${form.time}から 約${s.durationMinutes}分`

  const submit = async () => {
    setState('sending')
    try {
      const { demo } = await submitBooking({
        storeId: form.storeId, date: form.date, time: form.time, trainerId: form.trainerId || ANY_TRAINER, concernId,
        name: form.name.trim(), contact: form.contact, contactValue: form.contactValue.trim(), message: form.message.trim(),
      })
      track(EVENTS.complete)
      setResult({ demo, place, when, trainer, concern: c?.text ?? '当日お話を伺います' })
      replace('done')
      // 名前・連絡先・メッセージは、完了した時点で消します
      setForm(emptyForm); setConcernId(''); setQuestion('')
    } catch { setState('error') }
  }

  return (
    <div className="wrap pt-10">
      <h1 tabIndex={-1} className="text-[29px] leading-[1.5]">内容をご確認ください</h1>
      <div className="mt-6"><Summary rows={[
        ['店舗', [place, store.address].filter(Boolean).join('\n')], ['日時', when], ['担当', trainer],
        ['ご相談内容', c ? `${c.category}\n${c.text}` : '当日お話を伺います'], ['伝えておきたいこと', form.message.trim()],
        ['お名前', `${form.name.trim()} 様`], ['ご連絡方法', [method.label, form.contactValue.trim()].filter(Boolean).join('\n')], ['相談料金', s.price],
      ]} /></div>
      <div className="mt-7 grid gap-3">
        {s.mode === 'demo' && <DemoNote>次へ進んでも、予約は成立しません。入力内容はどこにも送信されません。</DemoNote>}
        {s.mode === 'url'
          ? <><Button href={s.externalUrl}>予約ページで日時を確定する</Button><p className="text-[16px] text-sub">外部の予約ページが開きます。予約は、そちらで完了したときに成立します。</p></>
          : <Button disabled={state === 'sending'} onClick={submit}>{state === 'sending' ? '送信しています' : s.mode === 'demo' ? '予約完了画面を見る（デモ）' : 'この内容で予約する'}</Button>}
        {state === 'error' && <p role="alert" className="font-medium text-[#8f3d22]">送信できませんでした。予約はまだ成立していません。通信環境を確認して、もう一度お試しください。</p>}
        <Button variant="line" arrow={false} onClick={() => back('booking')}>内容を修正する</Button>
      </div>
    </div>
  )
}
