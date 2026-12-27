import { useEffect, useState } from 'react'
import { bookingSettings as s, contactSettings } from '../data/index.js'
import { Button, DemoNote, PhoneContact } from '../components/ui.jsx'

// メールアプリが開かない端末のための、もうひとつの送り方
function MailFallback({ text }) {
  const [state, setState] = useState('')
  const copy = async () => { try { await navigator.clipboard.writeText(text); setState('ok') } catch { setState('ng') } }
  return (
    <section className="mt-9 rounded-[24px] bg-sand px-5 py-5">
      <h2 className="text-[19px]">メールが開かないときは</h2>
      <p className="mt-2 text-[16px]">下の「お申し込みの内容」をコピーして、このアドレスへお送りください。</p>
      <p className="mt-2 text-[18px] font-bold tracking-normal select-all">{contactSettings.email}</p>
      <Button variant="line" arrow={false} className="mt-3" onClick={copy}>申し込みの内容をコピー</Button>
      <p role="status" className="text-[16px]">{state === 'ok' ? 'コピーしました。' : state === 'ng' ? 'コピーできませんでした。下の文章を長押しして選んでください。' : ''}</p>
      <PhoneContact className="mt-3" />
    </section>
  )
}

export default function Done({ result, replace, go }) {
  useEffect(() => { if (!result) replace('') }, [])
  if (!result) return null
  const { mode, text, url, online } = result
  return (
    <div className="wrap pt-10">
      {mode === 'demo' && <DemoNote className="mb-7"><b>申し込みは送信されていません。</b>受付先を設定する前の、完了画面の見本です。</DemoNote>}
      {mode === 'line' ? (
        <>
          <h1 tabIndex={-1} className="text-[27px] leading-[1.55]">LINEの送信ボタンで、<wbr />お申し込み完了です</h1>
          <p className="mt-4">トークの送信ボタンを押すと、申し込みが届きます。</p>
          <Button className="mt-5" href={url}>LINEをもう一度開く</Button>
          <p className="mt-8 font-serif text-[20px] leading-[1.9] font-medium whitespace-pre-line text-deep">{s.replyMessage}</p>
        </>
      ) : mode === 'mail' ? (
        <>
          <h1 tabIndex={-1} className="text-[27px] leading-[1.55]">メールの送信ボタンで、<wbr />お申し込み完了です</h1>
          <p className="mt-4">まだ送信されていません。開いたメールの送信ボタンを押すと、申し込みが届きます。</p>
          <Button className="mt-5" href={url}>メールをもう一度開く</Button>
          <MailFallback text={text} />
          <p className="mt-9 font-serif text-[20px] leading-[1.9] font-medium text-deep">メールが届きましたら、担当から返信いたします。お待ちください。</p>
        </>
      ) : <h1 tabIndex={-1} className="text-[25px] leading-[1.7] whitespace-pre-line max-[350px]:text-[22px]">{s.replyMessage}</h1>}
      <p className="mt-3">ご希望の日時は、担当からの返信をもって確定します。</p>
      {online && <p className="mt-3 rounded-2xl bg-sand px-5 py-3.5">オンライン相談は、Google Meetで行います。参加用のリンクは、メールでお送りします。</p>}

      <h2 className="mt-9 text-[19px]">お申し込みの内容</h2>
      <p className="mt-3 rounded-[20px] rounded-tr-md bg-[#dfe3cd] px-5 py-4 text-[16px] whitespace-pre-line select-text">{text}</p>
      <p className="mt-7 text-[16px] text-sub">うまく話せなくても大丈夫です。お話を伺いながら、一緒に整理します。</p>
      <Button variant="line" arrow={false} className="mt-7" onClick={() => go('')}>トップページに戻る</Button>
    </div>
  )
}
