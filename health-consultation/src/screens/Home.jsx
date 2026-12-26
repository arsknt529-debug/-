import { useEffect, useRef, useState } from 'react'
import { brandSettings as b, categories, categoryById, describeConcern } from '../data/index.js'
import { categoryIcons } from '../components/icons.js'
import { photoUrl } from '../components/photos.js'
import { checkText } from '../services/safety.js'
import { Button, SafetyAlert, TextButton } from '../components/ui.jsx'
import { Photo, RoomScene, TeamBackdrop } from '../components/Scenes.jsx'

const CategoryIcon = ({ name, ...rest }) => { const Icon = categoryIcons[name]; return <Icon strokeWidth={1.1} aria-hidden {...rest} /> }

const hero = b.photos.hero.src && photoUrl(b.photos.hero.src)

// 見出しは1文字ずつ現れ、赤い言葉（accent）の下にはあとから線が引かれます
function Title({ intro }) {
  let n = 0
  const chars = (text) => [...text].map((ch, i) => <span key={i} className={`inline-block ${intro('hero-char')}`} style={{ animationDelay: `${1.2 + n++ * 0.075}s` }}>{ch}</span>)
  return b.hero.title.map((line) => {
    const [before, after] = line.split(b.hero.accent)
    return <span key={line} className="block">{chars(before)}{after !== undefined && <><span className={`marker text-[#b3261e] ${intro('marker-draw')}`}>{chars(b.hero.accent)}</span>{chars(after)}</>}</span>
  })
}

// 画面に入ったときに、ふわっと現れるようにします（動きは index.css の .reveal）
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!window.IntersectionObserver) { el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

// 冒頭の演出は、ページを開いた最初の1回だけ（戻ったときは繰り返さない）
let played = false

export default function Home({ route, back, form, update, concernId, chooseCategory, chooseDetail, consult }) {
  const category = categoryById(route.id)
  const concern = describeConcern(concernId, form.ownConcern)
  const message = useReveal(), chooser = useReveal(), talk = useReveal()
  const show = (el) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    el.querySelector('h2').focus({ preventScroll: true })
  }
  // 悩みを選んだら次の質問へ、細かく選んだらトレーナーの欄へ、自動で送ります
  const pickCategory = (id) => { chooseCategory(id); requestAnimationFrame(() => show(chooser.current)) }
  const pickDetail = (id) => { chooseDetail(id); setTimeout(() => talk.current && show(talk.current), 320) }
  const [first] = useState(!played)
  useEffect(() => { played = true }, [])
  const intro = (name) => (first ? name : '')
  return (
    <>
      {/* 1. タイトル。スマートフォンは「見出し → 写真」、PCは写真の左の壁に見出しを重ねる */}
      <header>
        <div className="relative overflow-hidden" style={{ background: b.photos.hero.wall }}>
          <div className="relative z-1 mx-auto max-w-[42rem] px-7 pt-[calc(3.25rem+env(safe-area-inset-top))] pb-6 lg:absolute lg:top-[7vw] lg:left-[4vw] lg:p-0">
            <p className={`${intro('hero-text')} font-serif text-[17px] leading-snug font-semibold tracking-[0.16em] text-deep lg:text-[max(17px,1.5vw)]`} style={{ animationDelay: '1.1s' }}>{b.service}</p>
            <h1 tabIndex={-1} className="mt-5 text-[clamp(34px,10.6vw,56px)] leading-[1.5] tracking-[0.05em] whitespace-nowrap lg:mt-[1.6vw] lg:text-[4.1vw]">
              <Title intro={intro} />
            </h1>
          </div>
          <div className={`relative overflow-hidden ${intro('hero-photo')}`}>
            {hero
              ? <img src={hero} alt={b.photos.hero.alt} className="hero-drift block h-[86vw] w-full object-cover object-[88%_50%] [mask-image:linear-gradient(transparent,#000_16%)] sm:h-[56vw] lg:h-[46vw] lg:object-[50%_20%] lg:[mask-image:none]" />
              : <Photo fallback={RoomScene} className="h-[86vw] sm:h-[56vw] lg:h-[46vw]" />}
            {/* 窓からの光が、写真の上をゆっくり横切る */}
            <div aria-hidden className={`pointer-events-none absolute inset-0 opacity-0 ${intro('hero-light')}`} />
          </div>
          {/* ホワイトイン */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 z-2 bg-white opacity-0 ${intro('hero-white')}`} />
        </div>
        <div className="overflow-hidden bg-ivory py-12">
          <div ref={message} className="reveal stagger wrap">
            <h2 className="text-[clamp(21px,6.1vw,30px)] leading-[1.6]">{b.hero.messageTitle}</h2>
            <p className="mt-4">{b.hero.message}</p>
          </div>
        </div>
      </header>

      {/* 2. 選ぶだけの悩み：8項目 → さらに細かく */}
      <section ref={chooser} className="reveal scroll-mt-2 pt-14 pb-16">
        <div key={route.id} className="wrap enter" aria-live="polite">
          {category ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2.5 font-serif text-[19px] font-semibold text-deep"><CategoryIcon name={category.icon} size={28} />{category.title}</p>
                <TextButton className="-mr-2 whitespace-nowrap" onClick={() => back('')}>選び直す</TextButton>
              </div>
              <h2 tabIndex={-1} className="mt-3 text-[clamp(22px,6.4vw,30px)] leading-[1.5] outline-none">{category.ask}</h2>
              <ul className="stagger mt-7 grid grid-cols-2 gap-3">
                {category.options.map((text, i) => {
                  const id = `${category.id}-${i}`, on = concernId === id
                  return (
                    <li key={id} className="grid">
                      <button type="button" aria-pressed={on} onClick={() => pickDetail(id)}
                        className={`press min-h-[84px] rounded-[20px] px-3 py-3 text-center text-[17px] leading-snug font-medium tracking-normal ${on ? 'chosen bg-deep text-ivory' : 'bg-ivory shadow-soft hover:bg-white'}`}>{text}</button>
                    </li>
                  )
                })}
              </ul>
              {category.note && <p className="mt-6 rounded-2xl bg-[#f3e2d6] px-4 py-3.5 text-[16px] leading-relaxed">{category.note}</p>}
            </>
          ) : (
            <>
              <h2 tabIndex={-1} className="text-[clamp(23px,6.6vw,30px)] leading-[1.5] outline-none">気になるものを、<wbr />ひとつ選んでください</h2>
              <ul className="tiles mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-[#cdb99f] bg-[#d8c8b2] shadow-soft">
                {categories.map((c) => {
                  const on = concernId.split('-')[0] === c.id
                  return (
                    <li key={c.id} className="grid overflow-hidden bg-ivory">
                      <button type="button" aria-pressed={on} onClick={() => pickCategory(c.id)}
                        className={`group flex min-h-[124px] flex-col items-center justify-center gap-3 px-2 py-5 transition-colors duration-200 active:bg-sand ${on ? 'bg-[#f1eadc]' : 'bg-ivory hover:bg-white'}`}>
                        <CategoryIcon name={c.icon} size={34} className="text-olive transition-transform duration-200 group-hover:-translate-y-1 group-active:scale-90" />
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
        <div className="wrap">
          <div className="mt-9 rounded-[24px] border border-[#cdb99f] px-4 pt-5 pb-4 sm:px-6">
            <label htmlFor="own" className="block font-serif text-[20px] leading-normal font-semibold">{category ? '当てはまるものがないときは' : 'この中にないお悩みは'}</label>
            <p id="own-note" className="mt-1 text-[16px] leading-relaxed text-sub">どんなことでも、ご自由にお書きください。</p>
            <textarea id="own" aria-describedby="own-note" rows={3} maxLength={300} value={form.ownConcern} onChange={(e) => update({ ownConcern: e.target.value })} className="field mt-3 block" placeholder="例：孫と一緒に走れる身体になりたい" />
            <SafetyAlert kind={checkText(form.ownConcern)} />
            {form.ownConcern.trim() && <Button className="enter mt-3" onClick={() => show(talk.current)}>この内容で相談する</Button>}
          </div>
        </div>
      </section>

      {/* 3. トレーナーに相談する */}
      <section ref={talk} className="reveal relative overflow-hidden bg-[#33372a] text-ivory">
        <TeamBackdrop photo={b.photos.team} />
        <div className="stagger wrap relative pt-[205px] pb-[calc(3rem+env(safe-area-inset-bottom))] md:pt-[37vw]">
          <h2 tabIndex={-1} className="text-[29px] leading-[1.5] outline-none">{concern ? <>あとは、トレーナーに<br />話すだけです。</> : <>トレーナーに、<br />直接相談できます。</>}</h2>
          {concern && <p className="mt-5 rounded-2xl bg-ivory/12 px-5 py-3.5 leading-relaxed"><span className="block text-[15px]">ご相談内容</span><b className="font-serif text-[19px] font-semibold whitespace-pre-line">{concern.category}／{concern.text}</b></p>}
          <Button variant="light" className="nudge mt-7" onClick={consult}>トレーナーに相談する</Button>
          <p className="mt-4 text-center text-[16px]">15分無料・入会不要・相談だけでもOK</p>
          {hero && <p className="mt-10 text-[13px] text-ivory/75">冒頭の写真はイメージです。</p>}
        </div>
      </section>
    </>
  )
}
