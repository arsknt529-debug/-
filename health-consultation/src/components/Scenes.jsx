// 写真が届くまでの仮のビジュアル。brandSettings.photos / trainer.photo に写真を入れると切り替わります。

import { photoUrl } from './photos.js'

// 枝葉（根元から上へ伸びる）
function Branch({ x, y, scale = 1, rotate = 0, flip = 1, a = '#6F7650', b = '#8C9268', n = 8 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale * flip} ${scale})`}>
      <path d={`M0 0C6 -50 -4 -110 14 ${-n * 21}`} fill="none" stroke="#6B5B45" strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const t = -(i + 1) * 20
        const len = 40 - i * 2
        return (
          <g key={i} transform={`translate(${2 + i} ${t})`}>
            <path d={`M0 0C10 -14 ${len - 10} -16 ${len} -8C${len - 10} 4 12 6 0 0Z`} fill={a} transform="rotate(-24)" />
            <path d={`M0 0C10 -14 ${len - 10} -16 ${len} -8C${len - 10} 4 12 6 0 0Z`} fill={b} transform="translate(0 -9) scale(-1 1) rotate(-30)" />
          </g>
        )
      })}
    </g>
  )
}

const svg = { className: 'absolute inset-0 h-full w-full', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true }

// 横顔の人物（右向き。左向きは反転して使う）
function Person({ x, y, flip = 1, skin, shade, hair, hairLight, top, topShade, inner, long }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${1.12 * flip} 1.12)`}>
      {long && <path d="M-6 -66C-58 -66 -66 -20 -60 22C-58 48 -50 66 -34 70C-18 72 -8 60 -6 40Z" fill={hair} />}
      {/* 首・からだ */}
      <path d="M-34 24L-36 98H18L12 50Z" fill={shade} />
      <path d="M-36 82C-78 92 -104 112 -112 156L-124 270H78C74 220 70 150 52 118C42 100 30 90 16 84C6 104 -22 104 -36 82Z" fill={top} />
      <path d="M-36 82C-78 92 -104 112 -112 156L-124 270H-62C-70 200 -66 140 -36 82Z" fill={topShade} />
      <path d="M-36 82C-22 104 6 104 16 84L24 90C10 118 -28 116 -44 86Z" fill={inner} />
      {/* 顔 */}
      <path d="M-44 -6C-46 -44 -22 -64 6 -62C30 -60 42 -44 43 -26C43 -18 41 -14 43 -9C46 -2 55 6 54 10C53 14 47 14 46 16C46 19 49 21 48 24L40 28L46 32C48 36 43 38 43 41C45 48 42 56 32 58C18 60 2 54 -8 44C-28 40 -42 24 -44 -6Z" fill={skin} />
      <path d="M-30 32C-14 44 6 56 30 58C18 62 -2 60 -16 52C-24 47 -28 40 -30 32Z" fill={shade} opacity=".7" />
      <ellipse cx="18" cy="13" rx="12" ry="8" fill="#D9805F" opacity=".32" />
      {/* 笑った口・目もと */}
      <path d="M47 23C38 25 29 23 22 17C24 31 34 37 45 33Z" fill="#8E3F32" /><path d="M47 23C38 25 29 23 22 17C25 25 34 30 46 27Z" fill="#FFFDF8" />
      <g fill="none" stroke="#4A3225" strokeLinecap="round">
        <path d="M22 -9Q30 -17 37 -9" strokeWidth="3" /><path d="M18 -23Q28 -30 38 -24" strokeWidth="3.4" stroke={hair} />
        <path d="M12 -8L5 -12M12 -4L5 -3" strokeWidth="1.4" opacity=".5" /><path d="M17 11Q14 19 18 27" strokeWidth="1.4" opacity=".4" />
      </g>
      {/* 髪・耳 */}
      {long
        ? <><path d="M34 -50C22 -76 -28 -80 -48 -50C-62 -28 -62 14 -52 40C-46 56 -30 60 -20 50C-8 38 -12 14 -8 -4C-4 -24 14 -34 34 -50Z" fill={hair} /><path d="M22 -58C-8 -66 -36 -48 -42 -14C-46 10 -42 30 -36 44M8 -52C-18 -48 -30 -24 -30 4" fill="none" stroke={hairLight} strokeWidth="3" strokeLinecap="round" opacity=".75" /><circle cx="-10" cy="22" r="3.500" fill="#FFFDF8" /></>
        : <><path d="M42 -36C40 -62 14 -78 -14 -72C-46 -66 -56 -36 -48 -4C-46 8 -40 18 -34 22C-32 12 -30 6 -24 2L-14 6L-10 -20C6 -30 24 -30 42 -36Z" fill={hair} /><path d="M-48 -4C-46 8 -40 18 -34 22C-32 12 -30 6 -24 2L-14 6L-12 -14C-26 -20 -40 -16 -48 -4Z" fill={hairLight} /><path d="M34 -46C16 -58 -12 -58 -30 -44" fill="none" stroke={hairLight} strokeWidth="3" strokeLinecap="round" opacity=".7" /><path d="M-16 -6C-28 -12 -34 4 -24 14C-20 18 -14 16 -13 10Z" fill={skin} stroke={shade} strokeWidth="2" /></>}
    </g>
  )
}

// 窓辺で向かい合って笑う二人。スマートフォンでは中央だけ、PCでは左右まで見えます。
export function RoomScene() {
  const sweater = { top: '#7F8660', topShade: '#646B49', inner: '#FFFDF8' }
  const knit = { top: '#B97A5A', topShade: '#9A6046', inner: '#F4E6D6' }
  return (
    <svg viewBox="0 0 1200 600" {...svg} preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="wall" x1="0" x2="1"><stop stopColor="#E8DDCC" /><stop offset="1" stopColor="#F0E8DC" /></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#FFFBEF" /><stop offset="1" stopColor="#F3E8CC" /></linearGradient>
        <linearGradient id="table" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#C9A077" /><stop offset="1" stopColor="#B58A62" /></linearGradient>
        <clipPath id="pane"><rect x="0" y="0" width="250" height="270" rx="3" /></clipPath>
      </defs>
      <rect y="-400" width="1200" height="1000" fill="url(#wall)" />
      <g fill="#FFFCF3" opacity=".6"><path d="M790 150L890 184V300L790 266ZM900 188L1000 222V338L900 304Z" /></g>
      {[475, 90].map((x, i) => (
        <g key={x} transform={`translate(${x} 178)`}>
          <rect x="-12" y="-12" width="274" height="294" rx="8" fill="#B08D68" />
          <g clipPath="url(#pane)">
            <rect width="250" height="270" fill="url(#sky)" />
            {!i && <circle cx="176" cy="52" r="26" fill="#FFF" />}
            <path d="M-6 170C50 118 104 134 148 150C190 128 220 132 256 142V270H-6Z" fill="#D3D0AC" />
            <path d="M-6 204C50 172 100 190 150 200C190 186 224 188 256 194V270H-6Z" fill="#B0B287" />
            <path d="M-6 240C70 214 160 230 256 224V270H-6Z" fill="#8C9268" />
          </g>
          <path d="M125 0V270M0 92H250M0 184H250" stroke="#B08D68" strokeWidth="6" />
          <rect x="-24" y="280" width="298" height="14" rx="3" fill="#C09D76" />
        </g>
      ))}
      <g>
        <Branch x={1030} y={420} scale={1.4} rotate={-14} n={9} />
        <Branch x={1040} y={420} scale={1.2} rotate={18} flip={-1} n={9} a="#5E6644" />
        <Branch x={1036} y={424} scale={1.4} rotate={3} n={10} a="#7C845A" />
        <path d="M984 410H1092L1078 520H998Z" fill="#B57F5F" /><path d="M1046 410H1092L1078 520H1050Z" fill="#96624A" />
      </g>
      <Person x={478} y={282} skin="#EBBF9C" shade="#D39F7B" hair="#4A3A30" hairLight="#8F8378" {...sweater} />
      <Person x={722} y={290} flip={-1} long skin="#F2CDAF" shade="#DDAE8C" hair="#5A3E30" hairLight="#9A7A66" {...knit} />
      <path d="M0 470H1200V600H0Z" fill="url(#table)" /><path d="M0 470H1200V476H0Z" fill="#E3C39D" />
      <path d="M560 476H640L720 600H590Z" fill="#F7E3C0" opacity=".4" />
      {/* 腕と手 */}
      {[1, -1].map((f) => (
        <g key={f} transform={`translate(${f > 0 ? 478 : 722} 0) scale(${f} 1)`}>
          <path d="M-62 420C-50 480 -30 504 0 504L62 500V474L10 470C0 450 -10 420 -20 400Z" fill={f > 0 ? sweater.topShade : knit.topShade} />
          <path d="M56 472C76 468 92 470 98 480C102 490 92 502 78 502L56 502Z" fill={f > 0 ? '#E2B28D' : '#F2CDAF'} />
        </g>
      ))}
      {[566, 640].map((x) => (
        <g key={x} transform={`translate(${x} 496) scale(.74)`}>
          <ellipse cx="6" cy="22" rx="52" ry="8" fill="#6E4C32" opacity=".3" /><ellipse cy="18" rx="46" ry="8" fill="#FFFDF8" />
          <path d="M-31 -24H31C31 2 21 17 0 17S-31 2 -31 -24Z" fill="#FFFDF8" /><path d="M12 -24H31C31 2 21 17 0 17C10 8 14 -6 12 -24Z" fill="#E2D6C4" />
          <ellipse cy="-24" rx="31" ry="6.500" fill="#EFE5D6" /><ellipse cy="-23" rx="26" ry="4.500" fill="#6B4630" />
        </g>
      ))}
    </svg>
  )
}

// カフェのテーブルを真上から
export function CafeScene() {
  return (
    <svg viewBox="0 0 800 520" {...svg}>
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#CFA67B" /><stop offset="1" stopColor="#AF8159" /></linearGradient>
        <radialGradient id="coffee" cx=".4" cy=".35"><stop stopColor="#8A5C3C" /><stop offset="1" stopColor="#5A3A27" /></radialGradient>
      </defs>
      <rect width="800" height="520" fill="url(#wood)" />
      <path d="M0 128H800M0 262H800M0 396H800" stroke="#8F6644" strokeWidth="2.5" opacity=".5" />
      <path d="M0 60C200 50 380 76 800 56M0 190C260 206 500 176 800 196M0 330C180 318 460 346 800 326M0 460C300 446 520 474 800 454" stroke="#8F6644" strokeWidth="1.3" opacity=".3" fill="none" />
      <g fill="#FFF3D6" opacity=".42"><path d="M150 0H300L160 230H10ZM326 0H470L330 230H186ZM-10 262H140L-20 520H-150ZM166 262H310L150 520H10Z" /></g>
      <g transform="translate(560 -10)" opacity=".28"><Branch x={150} y={0} rotate={206} scale={1.7} a="#4A3524" b="#4A3524" n={9} /><Branch x={60} y={-10} rotate={190} scale={1.3} a="#4A3524" b="#4A3524" n={8} /></g>
      {/* ノート */}
      <g transform="rotate(-9 270 300)">
        <rect x="178" y="190" width="200" height="250" rx="6" fill="#6E4C32" opacity=".28" transform="translate(12 14)" />
        <rect x="178" y="190" width="200" height="250" rx="6" fill="#FFFDF8" /><rect x="178" y="190" width="20" height="250" rx="6" fill="#777D55" />
        <path d="M222 240H350M222 272H350M222 304H350M222 336H310" stroke="#D9CCB9" strokeWidth="2" />
      </g>
      <g transform="rotate(24 400 380)"><rect x="394" y="280" width="9" height="150" rx="4" fill="#50583D" /><path d="M394 430H403L398.500 446Z" fill="#E9DFD0" /></g>
      {/* コーヒー */}
      <g transform="translate(540 290)">
        <circle r="116" cx="14" cy="16" fill="#6E4C32" opacity=".32" />
        <circle r="116" fill="#FFFDF8" /><circle r="96" fill="none" stroke="#E2D6C4" strokeWidth="3" />
        <path d="M58 -40L104 -76" stroke="#F4EDE1" strokeWidth="20" strokeLinecap="round" />
        <circle r="74" cx="6" cy="7" fill="#CDBEA9" /><circle r="74" fill="#F8F1E6" /><circle r="63" fill="url(#coffee)" />
        <path d="M-40 -28A50 50 0 0 1 4 -50" stroke="#C99C74" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
      </g>
    </svg>
  )
}

// トレーナー写真の仮枠
export function PortraitFrame() {
  return (
    <svg viewBox="0 0 600 440" {...svg}>
      <rect width="600" height="440" fill="#E4D8C6" />
      <path d="M210 0H330L250 330H130ZM346 0H460L380 330H266Z" fill="#FFFCF3" opacity=".7" />
      <rect y="360" width="600" height="80" fill="#B98C64" /><rect y="360" width="600" height="5" fill="#E0BE97" />
      <Branch x={500} y={300} scale={1.25} rotate={-10} n={9} /><Branch x={506} y={300} scale={1.1} rotate={18} n={9} a="#5E6644" />
      <path d="M466 292H544L534 372H476Z" fill="#B57F5F" /><path d="M510 292H544L534 372H514Z" fill="#96624A" />
      <g stroke="#6B4A33" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M206 408L218 296M338 408L326 296M232 392L238 300M312 392L306 300" />
        <path d="M218 292L210 176Q272 152 334 176L326 292" />
      </g>
      <path d="M212 178Q272 154 332 178L330 212Q272 192 214 212Z" fill="#8F6644" />
      <path d="M204 290Q272 274 340 290L336 306Q272 296 208 306Z" fill="#777D55" />
    </svg>
  )
}

export function Photo({ photo, fallback: Fallback, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {photo?.src && photoUrl(photo.src) ? <img src={photoUrl(photo.src)} alt={photo.alt} style={{ objectPosition: photo.position }} className="absolute inset-0 h-full w-full object-cover" /> : <Fallback />}
    </div>
  )
}

// 写真をうっすら敷いた、トレーナー欄の背景（全員の顔が上に、文字は下に来る配置）
export function TeamBackdrop({ photo }) {
  const url = photo?.src && photoUrl(photo.src)
  if (!url) return null
  return <img src={url} alt={photo.alt} aria-hidden={!photo.alt || undefined} style={{ opacity: photo.opacity }}
    className="team-photo absolute inset-x-0 top-0 h-[330px] w-full object-cover object-[46%_0%] [mask-image:linear-gradient(#000_72%,transparent)] md:h-auto md:[mask-image:linear-gradient(#000_60%,transparent)]" />
}
