import { categoryById, questions } from '../data/index.js'
import { categoryIcons } from '../components/icons.js'
import { Button, LinkRow } from '../components/ui.jsx'

export default function Category({ route, picked, chooseQuestion, consult, go }) {
  const c = categoryById(route.id)
  const Icon = categoryIcons[c.icon]
  return (
    <div className="wrap pt-9">
      <p className="flex items-center gap-3 text-[17px] text-deep"><Icon size={30} strokeWidth={1.1} aria-hidden />{c.title}</p>
      <h1 tabIndex={-1} className="mt-3 text-[29px] leading-[1.5]">こんなこと、<wbr />ありませんか？</h1>
      <p className="mt-2 text-sub">今のご自身に一番近いものを選んでください。</p>
      <ul className="mt-7 grid gap-3">
        {questions.filter((q) => q.categoryId === c.id).map((q) => (
          <li key={q.id}><LinkRow selected={picked.question === q.id} onClick={() => chooseQuestion(q.id)}>{q.text}</LinkRow></li>
        ))}
      </ul>
      <div className="mt-10 grid gap-3 border-t border-sand pt-8">
        <Button variant="line" arrow={false} onClick={() => go('ask')}>当てはまるものがない</Button>
        <div data-cta><Button onClick={() => consult(c.id)}>直接トレーナーに相談する</Button></div>
      </div>
    </div>
  )
}
