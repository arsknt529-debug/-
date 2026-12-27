import { ArrowRight, MapPin, Video } from 'lucide-react'
import { bookingSettings } from '../data/index.js'
import { Fuji } from './Fuji.jsx'
import { Guilloche } from './Guilloche.jsx'

export const meetIcons = { online: Video, store: MapPin }

const LOOK = {
  // オンライン：明るい面に緑のボタン。広く取って、先に目と指が届くようにする
  online: { card: 'part-l bg-ivory text-ink hover:bg-white', word: 'text-[clamp(23px,7vw,34px)] text-deep', icon: 'text-deep', go: 'bg-deep text-ivory', sub: 'text-sub' },
  // 店舗：暗い面に金の細枠
  store: { card: 'part-r border border-[#e3c08f]/55 bg-[#262a1f] text-ivory hover:bg-[#2d3225]', word: 'text-[clamp(23px,7vw,34px)] text-[#ecd0a6]', icon: 'text-[#e3c08f]', go: 'border border-[#e3c08f]/70 text-ivory', sub: 'text-ivory/85' },
}

function Panel({ meet, on, onClick }) {
  const l = LOOK[meet.id], Icon = meetIcons[meet.id]
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`calm press relative flex min-h-[236px] flex-col overflow-hidden rounded-[22px] px-3 pt-4 pb-3 text-left min-[360px]:px-4 sm:px-6 sm:pt-6 sm:pb-5 ${l.card}`}>
      {meet.id === 'online'
        ? <span aria-hidden className="absolute inset-x-0 top-0 h-[96px] overflow-hidden [mask-image:linear-gradient(#000_45%,transparent)] sm:h-[120px]"><Guilloche className="slow-turn top-[-88px] right-[-62px] w-[190px] text-[#8d573b] opacity-55 sm:top-[-110px] sm:right-[-50px] sm:w-[240px]" /></span>
        : <span aria-hidden className="absolute inset-x-0 top-3 opacity-55 [mask-image:linear-gradient(#000_55%,transparent)]"><Fuji className="h-[64px] text-[#e3c08f] sm:h-[90px]" /></span>}
      <Icon size={30} strokeWidth={1.2} aria-hidden className={`relative ${l.icon}`} />
      <span className="relative mt-auto block pt-6 text-[14px] leading-snug tracking-normal">{meet.where}</span>
      <span className="relative mt-1 block font-serif leading-[1.25] font-semibold">
        <span className={`block tracking-normal whitespace-nowrap ${l.word}`}>{meet.word}</span>
        <span className="block text-[20px] sm:text-[23px]">{meet.rest}</span>
      </span>
      <span className={`relative mt-2 block text-[14px] leading-[1.55] tracking-normal ${l.sub}`}>{meet.lead}</span>
      <span className={`relative mt-3 flex min-h-12 items-center justify-center gap-2 rounded-[14px] text-[16px] leading-none font-medium tracking-normal ${l.go}`}>相談する<ArrowRight size={18} strokeWidth={1.5} aria-hidden /></span>
    </button>
  )
}

// 相談のしかたの2択。左がオンライン、右が店舗。あいだを縦の飾り罫で仕切ります
export function MeetChoice({ value, onChoose }) {
  const [left, right] = bookingSettings.meets
  return (
    <div role="group" aria-label="相談のしかた" data-choice className="mt-4 grid grid-cols-[1.24fr_auto_1fr]">
      <Panel meet={left} on={value === left.id} onClick={() => onChoose(left.id)} />
      <span aria-hidden className="part-line flex w-5 flex-col items-center gap-1.5 py-2 text-[#e3c08f] sm:w-10">
        <span className="w-[5px] flex-1 border-r border-l-[2px] border-current" />
        <span className="font-en text-[17px] leading-none font-semibold tracking-normal">or</span>
        <span className="w-[5px] flex-1 border-r border-l-[2px] border-current" />
      </span>
      <Panel meet={right} on={value === right.id} onClick={() => onChoose(right.id)} />
    </div>
  )
}
