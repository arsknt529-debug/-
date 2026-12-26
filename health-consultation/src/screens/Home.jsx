import { Check, ChevronRight, PenLine } from 'lucide-react'
import { brandSettings as b, categories, faq } from '../data/index.js'
import { categoryIcons } from '../components/icons.js'
import { Button } from '../components/ui.jsx'
import { Photo, RoomScene } from '../components/Scenes.jsx'

export default function Home({ picked, chooseCategory, chooseQuestion, consult, go }) {
  return (
    <>
      <header className="pt-[env(safe-area-inset-top)] text-center">
        <p lang="en" className="py-4 font-en leading-tight font-semibold">
          <span className="block text-[23px] tracking-[0.2em]">{b.brand}</span>
          <span className="mt-1 block text-[14px] tracking-[0.24em] text-sub">{b.brandSub}</span>
        </p>
      </header>

      {/* 縦書きの看板と、窓辺の光 */}
      <section data-cta className="relative h-[clamp(430px,62svh,580px)]">
        <Photo photo={b.photos.hero} fallback={RoomScene} className="h-full" />
        <div className="absolute inset-0">
          <div className="mx-auto flex h-full max-w-[27rem] justify-end gap-3 px-5 pt-7">
            <p className="tategaki mt-24 font-serif text-[18px] leading-[1.9] font-medium tracking-[0.12em] max-[350px]:text-[16px]">あなたの健康に、<br />もっと身近な存在を。</p>
            <h1 tabIndex={-1} className="tategaki text-[clamp(37px,11vw,44px)] leading-tight tracking-[0.08em] whitespace-nowrap">{b.service}</h1>
          </div>
        </div>
      </section>

      <section className="wrap pt-11 pb-12">
        <p className="font-serif text-[22px] leading-[1.75] font-medium">最近、身体のことで<br />気になっていることはありませんか？</p>
        <p className="mt-6">毎日の食事のこと。<br />年齢とともに変わってきた身体のこと。<br />誰に聞いたらいいかわからなかったこと。</p>
        <p className="mt-5">小さな疑問から、ずっと抱えているお悩みまで。<br />私たちトレーナーが一緒に考えます。</p>
        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-1 text-[16px] font-medium text-deep">
          {['相談無料', '入会不要', '相談だけでもOK'].map((t) => (
            <li key={t} className="flex items-center gap-1.5 whitespace-nowrap"><Check size={18} strokeWidth={1.8} aria-hidden />{t}</li>
          ))}
        </ul>
      </section>

      <section className="wrap" aria-labelledby="ask-title">
        <h2 id="ask-title" className="text-[25px] leading-[1.6]">今、どんなことが<wbr />気になっていますか？</h2>
        <p className="mt-2 text-[16px] text-sub">近いものを選ぶと、アドバイスが読めます。登録はいりません。</p>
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
        <p className="mt-6">{b.company}<br />{b.brand} {b.store}<br />{b.address}</p>
      </footer>
    </>
  )
}
