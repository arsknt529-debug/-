import { useEffect, useRef, useState } from 'react'
import { useRouter } from './router.js'
import { track, EVENTS } from './services/analytics.js'
import { TopBar } from './components/ui.jsx'
import Home from './screens/Home.jsx'
import Trainer from './screens/Trainer.jsx'
import Booking from './screens/Booking.jsx'
import Confirm from './screens/Confirm.jsx'
import Done from './screens/Done.jsx'

const SCREENS = { home: Home, trainer: Trainer, booking: Booking, confirm: Confirm, done: Done }
const STEP = { trainer: 2, booking: 3, confirm: 3, done: 3 }
const VIEW = { home: EVENTS.home, booking: EVENTS.booking }

export const emptyForm = { meet: '', storeId: '', trainerId: '', date: '', time: '', name: '', contact: '', contactValue: '', ownConcern: '', message: '', consent: false }

export default function App({ saved }) {
  const { route, go, replace, back } = useRouter()
  // 入力内容はこの画面のメモリにだけ置き、端末やサーバーには保存しません
  const [form, setForm] = useState({ ...emptyForm, ...saved.form })
  const [concernId, setConcernId] = useState('')
  const [result, setResult] = useState(null)
  const update = (patch) => setForm((f) => ({ ...f, ...patch }))

  const latest = useRef(form)
  latest.current = form
  useEffect(() => {
    window.claude?.hot?.snapshot?.(() => {
      const { meet, storeId, trainerId, date, time } = latest.current
      return { form: { meet, storeId, trainerId, date, time } }
    })
  }, [])

  useEffect(() => { if (VIEW[route.screen]) track(VIEW[route.screen]) }, [route.screen])

  const chooseCategory = (id) => {
    track(EVENTS.category, id)
    if (concernId.split('-')[0] !== id) setConcernId(id)
    go(id)
  }
  const chooseDetail = (id) => { track(EVENTS.detail, id); setConcernId(id) }
  const consult = (meet) => { track(EVENTS.cta); update({ meet }); go('trainer') }

  const parent = { booking: 'trainer', confirm: 'booking' }[route.screen] ?? ''
  const Screen = SCREENS[route.screen]
  const home = route.screen === 'home'
  const props = { route, go, replace, back, form, update, setForm, concernId, setConcernId, result, setResult, chooseCategory, chooseDetail, consult }

  return (
    <>
      {!home && <TopBar step={STEP[route.screen]} onBack={() => (route.screen === 'done' ? go('') : back(parent))} onHome={() => go('')} />}
      <main key={route.screen} className={home ? '' : 'enter pb-16'}><Screen {...props} /></main>
    </>
  )
}
