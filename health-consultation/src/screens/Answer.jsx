import { answers, categoryById, isApproved, medicalFirst as isMedicalFirst, questionById, questions } from '../data/index.js'
import { Button, LinkRow, MedicalNote } from '../components/ui.jsx'

// 今の悩みの次から順に3件
const nextOf = (list, id) => { const i = list.findIndex((x) => x.id === id); return [...list.slice(i + 1), ...list.slice(0, i)].slice(0, 3) }

export default function Answer({ route, chooseQuestion, consult, go }) {
  const { id } = route
  const a = answers[id]
  const q = questionById(id)
  const cat = categoryById(q.categoryId)
  const others = cat ? nextOf(questions.filter((x) => x.categoryId === cat.id), id) : []
  const medical = a.medical && <MedicalNote urgent={a.medical.urgent}>{a.medical.text}</MedicalNote>
  // 緊急性に関わる内容と健康診断は、予約の案内より前（回答の上部）に出します
  const medicalFirst = isMedicalFirst(id)

  return (
    <article>
      <div className="wrap pt-9">
        <p className="text-[16px] leading-relaxed text-sub">{cat ? `${cat.title}｜${q.text}` : 'よくある健康のギモン'}</p>
        <h1 tabIndex={-1} className="mt-3 text-[28px] leading-[1.55] whitespace-pre-line max-[350px]:text-[25px]">{a.title}</h1>
        <p className="mt-6 font-serif text-[19px] leading-[1.9] font-medium text-deep">{a.empathy}</p>
        <p className="mt-4">{a.background}</p>
        {medicalFirst && <div className="mt-8">{medical}</div>}

        <h2 className="mt-12 text-[23px] leading-normal">確認したい3つのポイント</h2>
        <ol className="mt-4 border-t border-[#d3c4ae]">
          {a.points.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.75rem_1fr] border-b border-[#d3c4ae] py-5">
              <span aria-hidden className="font-en text-[30px] leading-none font-medium text-terra">0{i + 1}</span>
              <div><h3 className="text-[18px] leading-snug">{t}</h3><p className="mt-1.5">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>

      <section className="mt-12 bg-sand py-10">
        <div className="wrap">
          <h2 className="text-[23px] leading-normal">今日からできること</h2>
          <p className="mt-3 text-[18px]">{a.today}</p>
        </div>
      </section>

      <div className="wrap">
        <section className="pt-11">
          <h2 className="text-[16px] font-medium text-sub">トレーナーからの一言</h2>
          <p className="mt-2 font-serif text-[21px] leading-[1.9] font-medium">「{a.note}」</p>
        </section>
        {!medicalFirst && medical && <div className="mt-10">{medical}</div>}

        <section className="mt-12 rounded-[24px] bg-ivory p-6 shadow-soft">
          <h2 className="text-[23px] leading-[1.6]">あなたの場合も、<wbr />一緒に考えてみませんか？</h2>
          <p className="mt-3">{a.lead}</p>
          <p className="mt-3 text-[16px] text-sub">相談だけでも大丈夫です。入会の必要はありません。</p>
          <div data-cta className="mt-5"><Button onClick={() => consult(id)}>トレーナーに15分無料で相談する</Button></div>
          <Button variant="line" arrow={false} className="mt-3" onClick={() => go('')}>別の悩みについても調べる</Button>
        </section>

        {others.length > 0 && (
          <section className="mt-12">
            <h2 className="text-[20px]">同じテーマのお悩み</h2>
            <ul className="mt-4 grid gap-3">{others.map((o) => <li key={o.id}><LinkRow onClick={() => chooseQuestion(o.id)}>{o.text}</LinkRow></li>)}</ul>
          </section>
        )}

        <div className="mt-12 border-t border-sand pt-5 text-[15px] leading-[1.8] text-sub">
          {!isApproved(id) && <p className="mb-3">この回答は、専門家の監修を受ける前の確認用原稿です。</p>}
          <p>本サービスは一般的な健康情報の提供を目的としています。医療行為や診断を行うものではありません。症状や検査結果に不安がある場合は、医療機関にご相談ください。</p>
        </div>
      </div>
    </article>
  )
}
