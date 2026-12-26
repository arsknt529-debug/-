import { ANY_TRAINER, brandSettings, describeConcern, storeById, trainers } from '../data/index.js'
import { track, EVENTS } from '../services/analytics.js'
import { Button } from '../components/ui.jsx'
import { Photo, PortraitFrame, TeamBackdrop } from '../components/Scenes.jsx'

export default function Trainer({ form, update, go, concernId }) {
  const concern = describeConcern(concernId, form.ownConcern)
  const choose = (id) => { track(EVENTS.trainer, id); update({ trainerId: id }); go('booking') }
  return (
    <>
    <section className="relative overflow-hidden bg-[#33372a] text-ivory">
      <TeamBackdrop photo={brandSettings.photos.team} />
      <div className="wrap relative pt-[205px] pb-10 md:pt-[37vw]">
      <p lang="en" className="font-en text-[16px] font-semibold tracking-[0.16em]">MEET YOUR TRAINER</p>
      <h1 tabIndex={-1} className="mt-2 text-[29px] leading-[1.5]">私たちが、<wbr />お話を伺います。</h1>
      <p className="mt-5">健康のことを相談するとき、<br />どんな人が話を聞いてくれるのか。</p>
      <p className="mt-4">少しでも安心していただけるように、<br />私たちのことをご紹介します。</p>
      </div>
    </section>
    <div className="wrap">

      {concern && <p className="mt-8 rounded-2xl bg-sand px-5 py-3.5 text-[16px]">ご相談内容：<b className="font-medium whitespace-pre-line">{concern.category}／{concern.text}</b></p>}
      <h2 className="mt-9 text-[23px] leading-normal">相談したいトレーナーを<wbr />お選びください</h2>
      <ul className="mt-5 grid gap-5">
        {trainers.map((t) => {
          const on = !t.paused && form.trainerId === t.id
          const facts = [['資格', t.qualifications.join('、')], ['得意分野', t.specialties.join('・')], ['経歴', t.career]].filter(([, v]) => v)
          return (
            <li key={t.id} className={`rounded-[24px] bg-ivory p-4 shadow-soft sm:p-6 ${on ? 'ring-2 ring-deep' : ''}`}>
              <div className="grid grid-cols-[42%_1fr] items-center gap-4 sm:gap-7">
                <Photo photo={{ src: t.photo, alt: `${t.name}トレーナーの写真` }} fallback={PortraitFrame} className="aspect-[4/5] rounded-[16px]" />
                <div>
                  <h3 id={`t-${t.id}`} className="text-[23px] leading-tight tracking-[0.04em] whitespace-nowrap max-[350px]:text-[20px] sm:text-[28px]">{t.name}</h3>
                  {t.kana && <p lang="en" className="mt-1 font-en text-[15px] leading-snug font-semibold text-sub">{t.kana}</p>}
                  <p className="mt-2 text-[15px] leading-snug font-medium tracking-normal text-deep max-[350px]:text-[14px]">{t.role}</p>
                  {t.storeIds.length > 0 && (
                    <div className="mt-3 border-t border-sand pt-2.5 text-[15px] leading-relaxed tracking-normal">
                      <p className="text-[14px] text-sub">在籍店舗</p>
                      <ul>{t.storeIds.map((id) => <li key={id}>・{storeById(id).name}</li>)}</ul>
                    </div>
                  )}
                </div>
              </div>
              <div className="px-1 pt-4">
                <dl className="mb-4 grid gap-1 text-[16px] leading-relaxed tracking-normal">
                  {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[4.75rem_1fr]"><dt className="text-sub">{k}</dt><dd>{v}</dd></div>)}
                </dl>
                {t.message.map((m) => <p key={m} className="mb-4 font-serif text-[17px] leading-[1.8] font-medium">「{m}」</p>)}
                {t.about && <p className="mb-4 leading-[1.8]">{t.about}</p>}
                {t.draft && <p className="mb-4 text-[15px] text-sub">※得意分野と紹介文は準備中のため、仮の内容です。</p>}
                {t.paused
                  ? <p className="rounded-2xl bg-sand px-4 py-4 text-center font-medium">現在、新規受付を休止しています</p>
                  : <Button aria-describedby={`t-${t.id}`} onClick={() => choose(t.id)}>このトレーナーに相談する</Button>}
                {on && <p className="mt-2 text-center text-[15px] text-deep">現在選択中です</p>}
              </div>
            </li>
          )
        })}
      </ul>

      <section className="mt-8">
        <h2 className="text-[20px]">どなたでも大丈夫な方は</h2>
        <p className="mt-1 text-[16px] text-sub">ご希望の日時に合わせて、担当者を決めます。</p>
        <Button variant="line" arrow={false} className="mt-4" onClick={() => choose(ANY_TRAINER)}>担当者におまかせ</Button>
        {form.trainerId === ANY_TRAINER && <p className="mt-2 text-center text-[15px] text-deep">現在選択中です</p>}
      </section>
      <p className="mt-10 border-t border-sand pt-6 text-[16px]">無理な勧誘はいたしません。答えたくないことは、お話しいただかなくて大丈夫です。</p>
    </div>
    </>
  )
}
