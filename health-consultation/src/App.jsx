import { useEffect, useRef, useState } from 'react'
import { useRouter } from './router.js'
import { track, EVENTS } from './services/analytics.js'
import { medicalFirst, questionById } from './data/index.js'
import { StickyCta, TopBar } from './components/ui.jsx'
import Home from './screens/Home.jsx'
import Category from './screens/Category.jsx'
import Answer from './screens/Answer.jsx'
import Trainer from './screens/Trainer.jsx'
import Booking from './screens/Booking.jsx'
import Confirm from './screens/Confirm.jsx'
import Done from './screens/Done.jsx'
import Ask from './screens/Ask.jsx'

const SCREENS = { home: Home, category: Category, answer: Answer, trainer: Trainer, booking: Booking, confirm: Confirm, done: Done, ask: Ask }
const STEP = { category: 1, ask: 1, answer: 2, trainer: 3, booking: 4, confirm: 4, done: 4 }
const VIEW = { home: EVENTS.home, answer: EVENTS.answer, booking: EVENTS.booking, ask: EVENTS.ask }

export const emptyForm = { storeId: '', trainerId: '', date: '', time: '', name: '', contact: '', contactValue: '', message: '', consent: false }

export default function App({ saved }) {
  const { route, go, replace, back } = useRouter()
  // 入力内容はこの画面のメモリにだけ置き、端末やサーバーには保存しません
  const [form, setForm] = useState({ ...emptyForm, ...saved.form })
  const [concernId, setConcernId] = useState('')
  const [picked, setPicked] = useState({}) // 戻ったときに選択状態を見せるため
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)
  const update = (patch) => setForm((f) => ({ ...f, ...patch }))

  const latest = useRef(form)
  latest.current = form
  useEffect(() => {
    window.claude?.hot?.snapshot?.(() => {
      const { storeId, trainerId, date, time } = latest.current
      return { form: { storeId, trainerId, date, time } }
    })
  }, [])

  useEffect(() => { if (VIEW[route.screen]) track(VIEW[route.screen], route.id) }, [route.screen, route.id])

  const chooseCategory = (id) => {
    track(EVENTS.category, id)
    setPicked((p) => ({ ...p, category: id }))
    go(id)
  }
  const chooseQuestion = (id) => {
    track(EVENTS.question, id)
    setPicked((p) => ({ ...p, question: id }))
    setConcernId(id)
    go(id)
  }
  // 相談へ進む。いま見ている悩みやカテゴリーを引き継ぎます
  const consult = (concern) => {
    track(EVENTS.cta, route.id)
    if (typeof concern === 'string') setConcernId(concern)
    go('trainer')
  }
  const current = ['category', 'answer'].includes(route.screen) ? route.id : undefined

  const parent = {
    answer: questionById(route.id)?.categoryId ?? '', booking: 'trainer', confirm: 'booking',
  }[route.screen] ?? ''

  const Screen = SCREENS[route.screen]
  const sticky = ['home', 'category', 'answer'].includes(route.screen) && !medicalFirst(route.id)
  const props = { route, go, replace, back, form, update, setForm, concernId, setConcernId, picked, question, setQuestion, result, setResult, chooseCategory, chooseQuestion, consult }

  return (
    <>
      {route.screen !== 'home' && <TopBar step={STEP[route.screen]} onBack={() => (route.screen === 'done' ? go('') : back(parent))} onHome={() => go('')} />}
      <main key={route.id} className={`${route.screen === 'home' ? '' : 'enter'} ${sticky ? 'pb-24' : 'pb-16'}`}><Screen {...props} /></main>
      {sticky && <StickyCta key={`cta-${route.id}`} routeId={route.id} onClick={() => consult(current)} />}
    </>
  )
}
