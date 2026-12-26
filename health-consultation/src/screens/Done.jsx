import { useEffect } from 'react'
import { Button, DemoNote } from '../components/ui.jsx'
import { Summary } from './Confirm.jsx'

export default function Done({ result, replace, go }) {
  useEffect(() => { if (!result) replace('') }, [])
  if (!result) return null
  return (
    <div className="wrap pt-10">
      {result.demo ? (
        <>
          <h1 tabIndex={-1} className="text-[29px] leading-[1.5]">予約の流れは、<wbr />ここまでです</h1>
          <DemoNote className="mt-5"><b>予約は成立していません。</b>これは完了画面の見本です。入力内容は送信も保存もされていません。</DemoNote>
          <p className="mt-7">本番では、この画面で次の内容をお伝えします。</p>
        </>
      ) : (
        <>
          <h1 tabIndex={-1} className="text-[29px] leading-[1.5]">ご予約を受け付けました</h1>
          <p className="mt-4">お会いできるのを楽しみにしています。普段着のまま、手ぶらでお越しください。</p>
        </>
      )}
      <div className="mt-5"><Summary rows={[['店舗', result.place], ['日時', result.when], ['担当', result.trainer], ['ご相談内容', result.concern]]} /></div>
      <p className="mt-7 font-serif text-[20px] leading-[1.9] font-medium text-deep">うまく話せなくても大丈夫です。<br />お話を伺いながら、一緒に整理します。</p>
      <Button variant="line" arrow={false} className="mt-8" onClick={() => go('')}>トップページに戻る</Button>
    </div>
  )
}
