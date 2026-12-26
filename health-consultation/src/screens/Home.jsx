import { useEffect, useState } from 'react'
import { Check, ChevronRight, PenLine } from 'lucide-react'
import { brandSettings as b, categories, faq } from '../data/index.js'
import { categoryIcons } from '../components/icons.js'
import { Button } from '../components/ui.jsx'
import { photoUrl } from '../components/photos.js'
import { Photo, RoomScene, TeamBackdrop } from '../components/Scenes.jsx'

const hero = b.photos.hero.src && photoUrl(b.photos.hero.src)

// 見出しの中の1語だけを赤くします
const Accent = ({ text }) => {
  const [before, after] = text.split(b.hero.accent)
  return after === undefined ? text : <>{before}<span className="text-[#b3261e]">{b.hero.accent}</span>{after}</>
}

// 冒頭の演出は、ページを開いた最初の1回だけ（戻ったときは繰り返さない）
let played = false

const PROMISES = ['相談無料', '入会不要', '相談だけでもOK']

export default function Home({ picked, chooseCategory, chooseQuestion, consult, go }) {
  const [first] = useState(!played)
  useEffect(() => { played = true }, [])
  const intro = (name) => (first ? name : '')
  return (
    <>
      {/* スマートフォンは「見出し → 写真」、PCは写真の左の壁に見出しを重ねる */}
      <header data-cta>
        <div className="relative overflow-hidden" style={{ background: b.photos.hero.wall }}>
          <div className="relative z-1 mx-auto max-w-[42rem] px-7 pt-[calc(3.25rem+env(safe-area-inset-top))] pb-6 lg:absolute lg:top-[7vw] lg:left-[4vw] lg:p-0">
            <p className={`${intro('hero-text')} font-serif text-[17px] leading-snug font-semibold tracking-[0.16em] text-deep lg:text-[max(17px,1.5vw)]`} style={{ animationDelay: '1.1s' }}>{b.service}</p>
            <h1 tabIndex={-1} className="mt-5 text-[clamp(34px,10.6vw,56px)] leading-[1.5] tracking-[0.05em] whitespace-nowrap lg:mt-[1.6vw] lg:text-[4.1vw]">
              {b.hero.title.map((t, i) => <span key={t} className={`block ${intro('hero-text')}`} style={{ animationDelay: `${1.4 + i * 0.35}s` }}><Accent text={t} /></span>)}
            </h1>
          </div>
          <div className={intro('hero-photo')}>
            {hero
              ? <img src={hero} alt={b.photos.hero.alt} className="block h-[86vw] w-full object-cover object-[88%_50%] [mask-image:linear-gradient(transparent,#000_16%)] sm:h-[56vw] lg:h-[46vw] lg:object-[50%_20%] lg:[mask-image:none]" />
              : <Photo fallback={RoomScene} className="h-[86vw] sm:h-[56vw] lg:h-[46vw]" />}
          </div>
          {/* ホワイトイン */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 z-2 bg-white opacity-0 ${intro('hero-white')}`} />
        </div>
        <div className="bg-ivory py-12">
          <div className="wrap">
            <h2 className="text-[clamp(21px,6.1vw,30px)] leading-[1.6]">{b.hero.messageTitle}</h2>
            <p className="mt-4">{b.hero.message}</p>
          </div>
        </div>
      </header>

      {/* いちばん伝えたいこと：トレーナーに直接つながる */}
      <section data-cta className="relative overflow-hidden bg-[#33372a] text-ivory" aria-labelledby="direct-title">
        <TeamBackdrop photo={b.photos.team} />
        <div className="wrap relative pt-[205px] pb-12 md:pt-[37vw]">
          <h2 id="direct-title" className="text-[29px] leading-[1.5]">トレーナーに、<br />直接相談できます。</h2>
          <p className="mt-4">健康のこと、身体のこと。<br />気になったら、そのまま聞かせてください。</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[16px] font-medium">
            {PROMISES.map((t) => <li key={t} className="flex items-center gap-1.5 whitespace-nowrap"><Check size={18} strokeWidth={1.8} aria-hidden />{t}</li>)}
          </ul>
          <Button variant="light" className="mt-6" onClick={() => consult()}>トレーナーに直接相談する</Button>
          <p className="mt-3 text-center text-[16px]">15分無料カウンセリングのご予約へ進みます</p>
        </div>
      </section>

      <section className="wrap pt-11 pb-12">
        <p className="font-serif text-[22px] leading-[1.75] font-medium">最近、身体のことで<br />気になっていることはありませんか？</p>
        <p className="mt-6">毎日の食事のこと。<br />年齢とともに変わってきた身体のこと。<br />誰に聞いたらいいかわからなかったこと。</p>
        <p className="mt-5">小さな疑問から、ずっと抱えているお悩みまで。<br />私たちトレーナーが一緒に考えます。</p>
      </section>

      <section className="wrap" aria-labelledby="ask-title">
        <h2 id="ask-title" className="text-[25px] leading-[1.6]">今、どんなことが<wbr />気になっていますか？</h2>
        <p className="mt-2 text-[16px] font-medium">{b.hero.topics}</p>
        <p className="mt-1 text-[16px] text-sub">近いものを選ぶと、アドバイスが読めます。登録はいりません。</p>
        {/* 窓の格子のような一枚のパネル */}
        <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-[#cdb99f] bg-[#d8c8b2] shadow-soft">
          {categories.map((c) => {
            const Icon = categoryIcons[c.icon]
            const on = picked.category === c.id
            return (
              <li key={c.id} className="grid">
                <button type="button" onClick={() => chooseCategory(c.id)} aria-current={on || undefined}
                  className={`group flex min-h-[158px] flex-col items-start px-4 pt-5 pb-4 text-left transition-colors duration-200 active:bg-sand max-[350px]:px-3 ${on ? 'bg-[#f1eadc]' : 'bg-ivory hover:bg-white'}`}>
                  <Icon size={32} strokeWidth={1.1} className="text-olive transition-transform duration-200 group-active:scale-90" aria-hidden />
                  <span className="mt-3.5 font-serif text-[17px] leading-snug font-semibold tracking-normal">{c.title}</span>
                  <span className="mt-1.5 text-[15px] leading-normal tracking-normal text-sub">{c.desc}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <Button variant="line" arrow={false} className="mt-5" onClick={() => go('ask')}>
          <span className="flex items-center gap-3 text-left"><PenLine size={22} strokeWidth={1.3} className="shrink-0" aria-hidden />その他のお悩み・自由に質問する</span>
        </Button>
      </section>

      <section className="mt-16 bg-sand py-14">
        <div className="wrap">
          <h2 className="text-[25px] leading-[1.6]">よくある健康のギモン</h2>
          <ul className="mt-5 border-t border-[#b9a68c]">
            {faq.map((f) => (
              <li key={f.id} className="border-b border-[#b9a68c]">
                <button type="button" onClick={() => chooseQuestion(f.id)} className="press flex min-h-[72px] w-full items-center gap-4 py-4 text-left font-serif text-[18px] leading-relaxed font-medium">
                  <span className="grow">{f.text}</span><ChevronRight size={20} strokeWidth={1.4} className="shrink-0" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-deep py-16 text-ivory">
        <div className="wrap">
          <p className="text-[17px]">直接、トレーナーに聞いてみたい方へ</p>
          <h2 className="mt-2 text-[31px] leading-[1.45]">15分無料<wbr />カウンセリング</h2>
          <p className="mt-5">健康のことを、気軽にお話ししませんか？<br />ジムに通う予定がなくても大丈夫です。</p>
          <div data-cta className="mt-8"><Button variant="light" onClick={() => consult()}>15分無料で相談する</Button></div>
        </div>
      </section>

      <footer className="wrap pt-10 pb-4 text-[15px] leading-relaxed text-sub">
        <p className="font-serif text-[17px] leading-[1.9] text-ink">{b.philosophy}</p>
        <h2 className="mt-10 text-[21px] text-ink">本社情報</h2>
        <dl className="mt-3 border-t border-[#d3c4ae] text-[16px]">
          {b.companyInfo.map(([k, v]) => <div key={k} className="grid grid-cols-[5.5rem_1fr] border-b border-[#d3c4ae] py-3"><dt>{k}</dt><dd className="font-medium whitespace-pre-line text-ink">{v}</dd></div>)}
        </dl>
        {hero && <p className="mt-4 text-[14px]">冒頭の写真はイメージです。</p>}
      </footer>
    </>
  )
}
