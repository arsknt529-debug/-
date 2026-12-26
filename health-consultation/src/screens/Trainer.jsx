import { ANY_TRAINER, brandSettings, trainers } from '../data/index.js'
import { track, EVENTS } from '../services/analytics.js'
import { Button } from '../components/ui.jsx'
import { Photo, PortraitFrame, TeamBackdrop } from '../components/Scenes.jsx'

export default function Trainer({ form, update, go }) {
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

      {trainers.map((t) => (
        <section key={t.id} className="mt-9 overflow-hidden rounded-[24px] bg-ivory shadow-soft">
          <div className="relative">
            <Photo photo={{ src: t.photo, alt: `${t.name}の写真` }} fallback={PortraitFrame} className="aspect-[4/3]" />
            {!t.photo && <p className="absolute top-3 left-3 rounded-lg bg-ivory px-3 py-1 text-[14px] text-sub">写真は準備中です</p>}
          </div>
          <div className="p-6">
            <h2 className="text-[27px] leading-tight tracking-[0.08em]">{t.name}</h2>
            <p className="mt-1.5 text-[16px] text-sub">{t.role}</p>
            <dl className="mt-5 grid grid-cols-[5.5rem_1fr] gap-y-2 border-y border-sand py-4 text-[16px]">
              <dt className="text-sub">資格</dt><dd>{t.qualifications.join('、')}</dd>
              <dt className="text-sub">得意分野</dt><dd>{t.specialties.join('・')}</dd>
            </dl>
            <div className="mt-5 grid gap-3 font-serif text-[18px] leading-[1.9] font-medium">
              {t.message.map((m) => <p key={m} className="whitespace-pre-line">{m}</p>)}
            </div>
            <Button className="mt-6" onClick={() => choose(t.id)}>このトレーナーに相談する</Button>
            {form.trainerId === t.id && <p className="mt-2 text-center text-[15px] text-deep">現在選択中です</p>}
          </div>
        </section>
      ))}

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
