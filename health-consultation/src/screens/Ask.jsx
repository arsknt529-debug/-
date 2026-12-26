import { useState } from 'react'
import { contactSettings as c } from '../data/index.js'
import { checkText } from '../services/safety.js'
import { lineReady, lineUrl } from '../services/line.js'
import { Button, DemoNote, MedicalNote, Tel } from '../components/ui.jsx'

export function SafetyAlert({ kind }) {
  if (!kind) return null
  if (kind === 'urgent') return <div className="mt-4"><MedicalNote urgent live title="ご相談より先に、医療機関へ">急を要する症状の可能性があります。今つらい症状があるときは、ためらわず119番へお電話ください。迷うときは#7119で相談できます。</MedicalNote></div>
  return (
    <div className="mt-4">
      <MedicalNote live title="ひとりで抱えないでください">とてもつらいお気持ちの中、書いてくださってありがとうございます。今すぐ話せる窓口があります。身の危険を感じるときは、119番へお電話ください。</MedicalNote>
      <div className="mt-2 grid gap-2"><Tel number={c.emergency.mental}>{c.emergency.mentalLabel}</Tel><Tel number={c.emergency.ambulance}>緊急のとき（救急車）</Tel></div>
    </div>
  )
}

export default function Ask({ question, setQuestion, update, setConcernId, consult }) {
  const [msg, setMsg] = useState('')
  const kind = checkText(question)
  const text = question.trim()
  const send = () => setMsg(text ? 'demo' : 'empty')
  const direct = () => { if (text) { update({ message: text }); setConcernId('') } consult() }
  return (
    <div className="wrap pt-10">
      <h1 tabIndex={-1} className="text-[29px] leading-[1.5]">どんな小さなことでも、<br />聞かせてください。</h1>
      <p className="mt-5">うまく文章にできなくても大丈夫です。<br />今、気になっていることをそのままお書きください。</p>
      <label htmlFor="question" className="mt-8 block font-medium">ご質問・お悩み</label>
      <textarea id="question" rows={7} maxLength={c.maxLength} value={question} onChange={(e) => { setQuestion(e.target.value); setMsg('') }} aria-describedby="q-count" className="field mt-2 leading-relaxed"
        placeholder="例：最近疲れやすくなってきました。運動を始めたいのですが、何から始めればいいですか？" />
      <p id="q-count" className="text-right text-[15px] text-sub">{question.length}／{c.maxLength}文字</p>
      <SafetyAlert kind={kind} />
      <div className="mt-6 grid gap-3">
        {lineReady() && text
          ? <Button variant={kind ? 'line' : 'main'} href={lineUrl(text)}>公式LINEで質問を送る</Button>
          : <Button variant={kind ? 'line' : 'main'} onClick={send}>{lineReady() ? '公式LINEで質問を送る' : '公式LINEで質問を送る（デモ）'}</Button>}
        <div role="status">
          {msg === 'empty' && <p className="font-medium text-[#8f3d22]">気になっていることを、ひと言でもお書きください。</p>}
          {msg === 'demo' && <DemoNote><b>質問は送信されていません。</b>公式LINEとつなぐ前の見本です。本番では、この文章が入った状態でLINEのトーク画面が開きます。</DemoNote>}
        </div>
        <Button variant="line" arrow={false} onClick={direct}>直接15分無料で相談する</Button>
      </div>
      <p className="mt-7 text-[15px] leading-[1.8] text-sub">書いた内容は、この画面の中だけで扱います。ページを閉じると消え、保存はされません。直接相談へ進むと、予約画面の「伝えておきたいこと」に引き継がれます。</p>
    </div>
  )
}
