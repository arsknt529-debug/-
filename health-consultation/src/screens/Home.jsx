import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { brandSettings as b, categories, categoryById, describeConcern } from '../data/index.js'
import { categoryIcons } from '../components/icons.js'
import { photoUrl } from '../components/photos.js'
import { checkText } from '../services/safety.js'
import { Accent, Button, Rule, SafetyAlert, TextButton } from '../components/ui.jsx'
import { MeetChoice } from '../components/MeetChoice.jsx'
import { Fuji } from '../components/Fuji.jsx'
import { Guilloche } from '../components/Guilloche.jsx'
import { Photo, RoomScene, TeamBackdrop } from '../components/Scenes.jsx'

const CategoryIcon = ({ name, ...rest }) => { const Icon = categoryIcons[name]; return <Icon strokeWidth={1.1} aria-hidden {...rest} /> }

const hero = b.photos.hero.src && photoUrl(b.photos.hero.src)

// 画面に入ったときに、静かに現れるようにします（動きは index.css の .reveal）
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!window.IntersectionObserver) { el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { rootMargin: '0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

// 悩みを選ぶ欄の、写真の高さ（写真と見出しで共通）
const PHOTO_H = 'h-[300px] sm:h-[380px] lg:h-[460px]'

// 冒頭の演出は、ページを開いた最初の1回だけ（戻ったときは繰り返さない）
let played = false

export default function Home({ route, back, form, update, concernId, chooseCategory, chooseDetail, consult }) {
  const category = categoryById(route.id)
  const photo = b.photos[category?.photo ?? 'gym']
  const concern = describeConcern(concernId, form.ownConcern)
  const message = useReveal(), chooser = useReveal(), talk = useReveal()
  const show = (el) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // 2択のある欄は、小さな画面でも2択の下端まで見える位置で止めます（見出しが隠れない範囲で）
    const top = el.getBoundingClientRect().top, choice = el.querySelector('[data-choice]')
    const extra = choice ? Math.min(Math.max(choice.getBoundingClientRect().bottom - top + 16 - window.innerHeight, 0), 190) : 0
    window.scrollTo({ top: window.scrollY + top + extra, behavior: calm ? 'auto' : 'smooth' })
    el.querySelector('h2').focus({ preventScroll: true })
  }
  // 悩みを選んだら次の質問へ、細かく選んだら、ひと呼吸おいてトレーナーの欄へ送ります
  const pickCategory = (id) => { chooseCategory(id); requestAnimationFrame(() => show(chooser.current)) }
  const pickDetail = (id) => { chooseDetail(id); setTimeout(() => talk.current && show(talk.current), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 320 : 1000) }
  const [first] = useState(!played)
  useEffect(() => { played = true }, [])
  const intro = (name) => (first ? name : '')
  return (
    <>
      {/* 1. タイトル。スマートフォンは「見出し → 写真」、PCは写真の左の壁に見出しを重ねる */}
      <header>
        <div className="relative overflow-hidden" style={{ background: b.photos.hero.wall }}>
          <div className={`absolute inset-0 ${intro('hero-text')}`} style={{ animationDelay: '0.8s', animationDuration: '4s' }}>
            <Guilloche className="text-[#8d573b] top-[-1.5rem] left-[43%] w-[108vw] opacity-45 [mask-image:linear-gradient(90deg,transparent_2%,#000_38%)] sm:left-[50%] sm:w-[68vw] lg:top-[-3vw] lg:left-[-8vw] lg:z-1 lg:w-[42vw] mix-blend-multiply lg:opacity-40 lg:[mask-image:linear-gradient(90deg,#000_55%,transparent_96%)]" />
          </div>
          <div className="relative z-1 mx-auto max-w-[42rem] px-7 pt-[calc(3.25rem+env(safe-area-inset-top))] pb-6 lg:absolute lg:top-[7vw] lg:left-[4vw] lg:p-0">
            <p className={`${intro('hero-text')} font-serif text-[17px] leading-snug font-semibold tracking-[0.16em] text-deep lg:text-[max(17px,1.5vw)]`} style={{ animationDelay: '1.6s' }}>{b.service}<Rule className="mt-4 lg:mt-[1.4vw]" /></p>
            <h1 tabIndex={-1} className="mt-4 text-[clamp(31px,9.7vw,54px)] leading-[1.42] tracking-[0.05em] whitespace-nowrap lg:mt-[1vw] lg:text-[3.6vw]">
              {b.hero.title.map((t, i) => <span key={t} className={`block ${intro('hero-text')}`} style={{ animationDelay: `${2.2 + i * 0.9}s` }}><Accent text={t} word={b.hero.accent} color="text-[#a81f19]" /></span>)}
            </h1>
          </div>
          <div className="relative overflow-hidden">
            {hero
              ? <img src={hero} alt={b.photos.hero.alt} className={`${intro('hero-drift')} block h-[86vw] w-full object-cover object-[90%_50%] [mask-image:linear-gradient(transparent,#000_24%)] sm:h-[56vw] lg:h-[46vw] lg:object-[50%_38%] lg:[mask-image:none]`} />
              : <Photo fallback={RoomScene} className="h-[86vw] sm:h-[56vw] lg:h-[46vw]" />}
            {/* PCでは見出しの後ろを壁の色になじませて、文字を読みやすくする */}
            <div aria-hidden className="absolute inset-y-0 left-0 hidden w-[36%] lg:block" style={{ background: `linear-gradient(90deg, ${b.photos.hero.wall} 20%, transparent)` }} />
            {/* 下端を深緑に沈めて、写真に重なる案内バナーへつなぐ */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[34%] bg-linear-to-t from-[#33372a]/55 to-transparent" />
          </div>
          {/* 右上の無料相談。相談のしかたを選ぶ欄へ */}
          <button type="button" onClick={() => show(talk.current)} style={{ animationDelay: '1.6s' }}
            className={`${intro('hero-text')} calm absolute top-[calc(2.45rem+env(safe-area-inset-top))] right-5 z-1 min-h-12 rounded-full bg-deep px-5 text-[16px] leading-none font-medium text-ivory shadow-soft hover:bg-[#454c34] lg:top-8 lg:right-10 lg:min-h-14 lg:px-8 lg:text-[18px]`}>無料相談</button>
          {/* ホワイトイン */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 z-2 bg-ivory opacity-0 ${intro('hero-white')}`} />
        </div>
        <div className="bg-ivory">
          {/* 悩みを選ぶ欄への案内。写真の下端に重ねる */}
          <div className="wrap relative z-1 -mt-10">
            <button type="button" onClick={() => show(chooser.current)} style={{ animationDelay: '2.4s' }}
              className={`${intro('hero-text')} calm mb-11 flex min-h-20 w-full items-center justify-between gap-4 rounded-[24px] bg-deep py-4 pr-4 pl-6 text-left text-ivory shadow-soft hover:bg-[#454c34]`}>
              <span><span className="block font-serif text-[clamp(19px,5.5vw,23px)] leading-snug font-semibold tracking-[0.03em]">相談したいことを選ぶ</span><span className="mt-1 block text-[15px] leading-snug">選ぶだけで、相談へ進めます</span></span>
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border border-ivory/50"><ArrowDown size={20} strokeWidth={1.5} /></span>
            </button>
          </div>
          <div ref={message} className="reveal wrap">
            <Rule className="text-deep" />
            <h2 className="mt-5 text-[clamp(25px,7.6vw,38px)] leading-[1.5] tracking-[0.05em]">{b.hero.messageTitle.map((t) => <span key={t} className="block"><Accent text={t} word={b.hero.messageAccent} color="text-deep" /></span>)}</h2>
            <p className="mt-5">{b.hero.message}</p>
          </div>
          <Fuji className="mt-6 h-[150px] text-deep/75 sm:h-[190px] lg:h-[15vw]" />
        </div>
      </header>

      {/* 2. 選ぶだけの悩み：8項目 → さらに細かく */}
      <section ref={chooser} className="reveal relative overflow-hidden pb-16">
        <div key={photo.src} aria-hidden className={`absolute inset-x-0 top-0 bg-[#33372a] ${PHOTO_H}`}>
          {photoUrl(photo.src) && <img src={photoUrl(photo.src)} alt="" style={{ objectPosition: photo.position }} className="h-full w-full object-cover opacity-75" />}
          <div className="absolute inset-0 bg-linear-to-b from-[#33372a]/15 via-[#33372a]/55 to-[#33372a]/95" />
          <div className="absolute inset-0 overflow-hidden"><Guilloche className="top-[-5rem] left-[46%] w-[430px] text-[#ecd0a6] opacity-40 [mask-image:linear-gradient(90deg,transparent_4%,#000_45%)] sm:left-[55%] sm:w-[560px] lg:top-[-8rem] lg:w-[760px]" /></div>
        </div>
        <div key={route.id} className="wrap enter relative" aria-live="polite">
          {category ? (
            <>
              <div className={`flex flex-col justify-end pb-16 text-ivory ${PHOTO_H}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2.5 font-serif text-[19px] font-semibold"><CategoryIcon name={category.icon} size={28} />{category.title}</p>
                <TextButton className="-mr-2 whitespace-nowrap text-ivory! decoration-ivory/60!" onClick={() => back('')}>選び直す</TextButton>
              </div>
              <h2 tabIndex={-1} className="mt-2 text-[clamp(22px,6.4vw,30px)] leading-[1.5] outline-none">{category.ask}</h2>
              </div>
              <ul className="-mt-9 grid grid-cols-2 gap-3">
                {category.options.map((text, i) => {
                  const id = `${category.id}-${i}`, on = concernId === id
                  return (
                    <li key={id} className="grid">
                      <button type="button" aria-pressed={on} onClick={() => pickDetail(id)}
                        className={`calm min-h-[84px] rounded-[20px] px-3 py-3 text-center text-[17px] leading-snug font-medium tracking-normal ${on ? 'bg-deep text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}>{text}</button>
                    </li>
                  )
                })}
              </ul>
              {category.note && <p className="mt-6 rounded-2xl bg-[#f3e2d6] px-4 py-3.5 text-[16px] leading-relaxed">{category.note}</p>}
            </>
          ) : (
            <>
              <div className={`flex flex-col justify-end pb-16 text-ivory ${PHOTO_H}`}>
                <Rule className="text-[#e3c08f]" />
                <h2 tabIndex={-1} className="mt-4 text-[clamp(25px,7.6vw,38px)] leading-[1.45] tracking-[0.04em] whitespace-nowrap outline-none">
                  <span className="block">気になるものを</span>
                  <span className="block"><Accent text="一つ選んでください" word="一つ" color="text-[#ecd0a6]" /></span>
                </h2>
              </div>
              <ul className="-mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-[#cdb99f] bg-[#d8c8b2] shadow-soft">
                {categories.map((c) => {
                  const on = concernId.split('-')[0] === c.id
                  return (
                    <li key={c.id} className="grid overflow-hidden bg-ivory">
                      <button type="button" aria-pressed={on} onClick={() => pickCategory(c.id)}
                        className={`flex min-h-[124px] flex-col items-center justify-center gap-3 px-2 py-5 transition-colors duration-500 active:bg-sand ${on ? 'bg-[#f1eadc]' : 'bg-ivory hover:bg-white'}`}>
                        <CategoryIcon name={c.icon} size={34} className="text-olive" />
                        <span className="font-serif text-[18px] leading-snug font-semibold tracking-normal">{c.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
        {/* 選択肢にない悩みの記入欄。どちらの段階でも書けて、選んだ内容と一緒に引き継ぎます */}
        <div className="wrap relative">
          <div className="mt-9 rounded-[24px] border border-[#cdb99f] bg-sand/45 px-4 pt-5 pb-4 sm:px-6">
            <label htmlFor="own" className="block font-serif text-[20px] leading-normal font-semibold">{category ? '当てはまるものがないときは' : 'この中にないお悩みは'}</label>
            <p id="own-note" className="mt-1 text-[16px] leading-relaxed text-sub">どんなことでも、ご自由にお書きください。</p>
            <textarea id="own" aria-describedby="own-note" rows={3} maxLength={300} value={form.ownConcern} onChange={(e) => update({ ownConcern: e.target.value })} className="field mt-3 block" placeholder="例：孫と一緒に走りたい" />
            <SafetyAlert kind={checkText(form.ownConcern)} />
            {form.ownConcern.trim() && <Button className="enter mt-3" onClick={() => show(talk.current)}>この内容で相談する</Button>}
          </div>
        </div>
      </section>

      {/* 3. トレーナーに相談する */}
      <section ref={talk} className="reveal relative overflow-hidden bg-[#33372a] text-ivory">
        <TeamBackdrop photo={b.photos.team} />
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Guilloche className="top-[215px] left-[38%] w-[540px] text-[#e3c08f] opacity-[0.22] [mask-image:linear-gradient(200deg,transparent_12%,#000_48%)] sm:left-[52%] md:top-[30vw] md:w-[52vw]" />
        </div>
        <div className="wrap relative pt-[205px] pb-[calc(3rem+env(safe-area-inset-bottom))] md:pt-[37vw]">
          <Rule className="text-[#e3c08f]" />
          <h2 tabIndex={-1} className="mt-4 text-[clamp(25px,7.6vw,38px)] leading-[1.45] tracking-[0.04em] outline-none">
            {(concern ? ['あとは、トレーナーに', '話すだけです。'] : ['トレーナーに、', '直接相談できます。']).map((t) => <span key={t} className="block"><Accent text={t} word={concern ? '話す' : '直接'} color="text-[#ecd0a6]" /></span>)}
          </h2>
          {concern && <p className="mt-5 rounded-2xl bg-ivory/12 px-5 py-3.5 leading-relaxed"><span className="block text-[15px]">ご相談内容</span><b className="font-serif text-[19px] font-semibold whitespace-pre-line">{concern.category}／{concern.text}</b></p>}
          <p className="mt-5 font-serif text-[18px] leading-snug font-medium">相談のしかたを、お選びください。</p>
          <MeetChoice value={form.meet} onChoose={consult} />
          <p className="mt-4 text-center text-[16px]">15分無料・入会不要・相談だけでもOK</p>
          {hero && <p className="mt-10 text-[13px] text-ivory/75">冒頭の写真はイメージです。</p>}
        </div>
      </section>
    </>
  )
}
