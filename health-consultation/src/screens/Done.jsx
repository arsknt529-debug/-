import { useEffect } from 'react'
import { bookingSettings as s } from '../data/index.js'
import { Button, DemoNote } from '../components/ui.jsx'

export default function Done({ result, replace, go }) {
  useEffect(() => { if (!result) replace('') }, [])
  if (!result) return null
  const { mode, text, url } = result
  return (
    <div className="wrap pt-10">
      {mode === 'demo' && <DemoNote className="mb-7"><b>申し込みは送信されていません。</b>公式LINEとつなぐ前の、完了画面の見本です。</DemoNote>}
      {mode === 'line' ? (
        <>
          <h1 tabIndex={-1} className="text-[27px] leading-[1.55]">LINEの送信ボタンで、<wbr />お申し込み完了です</h1>
          <p className="mt-4">トークの送信ボタンを押すと、申し込みが届きます。</p>
          <Button className="mt-5" href={url}>LINEをもう一度開く</Button>
          <p className="mt-8 font-serif text-[20px] leading-[1.9] font-medium whitespace-pre-line text-deep">{s.replyMessage}</p>
        </>
      ) : <h1 tabIndex={-1} className="text-[25px] leading-[1.7] whitespace-pre-line max-[350px]:text-[22px]">{s.replyMessage}</h1>}
      <p className="mt-3">ご希望の日時は、担当からの返信をもって確定します。</p>

      <h2 className="mt-9 text-[19px]">お申し込みの内容</h2>
      <p className="mt-3 rounded-[20px] rounded-tr-md bg-[#dfe3cd] px-5 py-4 text-[16px] whitespace-pre-line">{text}</p>
      <p className="mt-7 text-[16px] text-sub">うまく話せなくても大丈夫です。お話を伺いながら、一緒に整理します。</p>
      <Button variant="line" arrow={false} className="mt-7" onClick={() => go('')}>トップページに戻る</Button>
    </div>
  )
}
