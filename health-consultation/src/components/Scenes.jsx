// 写真が届くまでの仮のビジュアル。brandSettings.photos / trainer.photo に写真を入れると切り替わります。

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

// 窓辺の部屋。スマートフォンでは中央だけ、PCでは左右まで見えます。
export function RoomScene() {
  return (
    <svg viewBox="0 0 1200 600" {...svg} preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="wall" x1="0" x2="1"><stop stopColor="#E4D8C6" /><stop offset="1" stopColor="#EFE6D9" /></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#FFFBEF" /><stop offset="1" stopColor="#F3E8CC" /></linearGradient>
        <linearGradient id="table" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#C49A70" /><stop offset="1" stopColor="#A97C55" /></linearGradient>
        <clipPath id="pane"><rect x="386" y="60" width="222" height="340" rx="4" /></clipPath>
        <clipPath id="pane2"><rect x="96" y="60" width="222" height="340" rx="4" /></clipPath>
      </defs>
      <rect width="1200" height="600" fill="url(#wall)" />
      {/* 壁に落ちる光 */}
      <g fill="#FFFCF3" opacity=".72">
        <path d="M640 96L728 128V250L640 218ZM738 132L838 168V290L738 254ZM640 232L728 264V388L640 356ZM738 268L838 304V428L738 392Z" />
        <path d="M900 150L990 182V300L900 268ZM1000 186L1100 222V340L1000 304Z" opacity=".6" />
      </g>
      {/* 窓 */}
      {['pane', 'pane2'].map((p, i) => (
        <g key={p} transform={`translate(${i ? -290 : 0} 0)`}>
          <rect x="374" y="48" width="246" height="364" rx="8" fill="#A98560" />
          <g clipPath="url(#pane)">
            <rect x="386" y="60" width="222" height="340" fill="url(#sky)" />
            {!i && <circle cx="556" cy="126" r="34" fill="#FFFFFF" opacity=".9" />}
            <path d="M380 290C430 236 480 250 520 270C560 246 590 250 612 262V400H380Z" fill="#D3D0AC" />
            <path d="M380 326C430 292 470 310 520 322C560 306 590 308 612 316V400H380Z" fill="#B0B287" />
            <path d="M380 368C440 340 520 356 612 350V400H380Z" fill="#8C9268" />
            <Branch x={392} y={210} rotate={118} scale={0.95} a="#7C845A" b="#9BA177" />
          </g>
          <path d="M497 60V400M386 172H608M386 286H608" stroke="#A98560" strokeWidth="7" />
          <path d="M386 63H608M389 60V400" stroke="#7F6145" strokeWidth="5" opacity=".45" />
          <rect x="362" y="408" width="270" height="16" rx="3" fill="#B8946D" />
          <rect x="362" y="424" width="270" height="5" fill="#8F6F50" opacity=".5" />
        </g>
      ))}
      {/* 奥の鉢植え */}
      <g>
        <Branch x={1030} y={420} scale={1.5} rotate={-14} n={9} />
        <Branch x={1040} y={420} scale={1.3} rotate={18} flip={-1} n={9} a="#5E6644" />
        <Branch x={1036} y={424} scale={1.6} rotate={3} n={10} a="#7C845A" />
        <path d="M984 410H1092L1078 520H998Z" fill="#B57F5F" /><path d="M1046 410H1092L1078 520H1050Z" fill="#96624A" />
      </g>
      {/* テーブル */}
      <path d="M0 486H1200V600H0Z" fill="url(#table)" />
      <path d="M0 486H1200V492H0Z" fill="#E0BE97" />
      <path d="M0 522C300 516 600 530 1200 520M0 560C400 552 700 570 1200 556" stroke="#8F6644" strokeWidth="1.5" opacity=".35" fill="none" />
      <path d="M520 492H640L760 600H590ZM656 492H740L900 600H776Z" fill="#F7E3C0" opacity=".4" />
      {/* 花器とオリーブ */}
      <ellipse cx="470" cy="520" rx="74" ry="9" fill="#6E4C32" opacity=".35" transform="translate(26 2)" />
      <Branch x={446} y={432} scale={0.92} rotate={-16} n={8} a="#5E6644" />
      <Branch x={452} y={432} scale={0.78} rotate={20} n={8} a="#7C845A" b="#9BA177" />
      <path d="M436 424H464C462 444 488 456 488 486C488 510 472 520 450 520S412 510 412 486C412 456 438 444 436 424Z" fill="#F4EDE1" />
      <path d="M452 424H464C462 444 488 456 488 486C488 510 472 520 450 520C476 502 470 462 452 444Z" fill="#CDBEA9" />
      {/* 向かい合う二つのカップ */}
      {[[600, 0], [716, 1]].map(([x, f]) => (
        <g key={x} transform={`translate(${x} 524)`}>
          <ellipse cx="14" cy="22" rx="58" ry="9" fill="#6E4C32" opacity=".35" />
          <ellipse cy="18" rx="50" ry="9" fill="#FFFDF8" /><ellipse cy="16" rx="34" ry="5" fill="#DCCFBC" />
          <path d={f ? 'M-30 -16C-52 -20 -52 8 -24 6' : 'M30 -16C52 -20 52 8 24 6'} fill="none" stroke="#EFE5D6" strokeWidth="6" />
          <path d="M-33 -24H33C33 2 22 17 0 17S-33 2 -33 -24Z" fill="#FFFDF8" />
          <path d="M12 -24H33C33 2 22 17 0 17C10 8 14 -6 12 -24Z" fill="#E2D6C4" />
          <ellipse cy="-24" rx="33" ry="7" fill="#EFE5D6" /><ellipse cy="-23" rx="28" ry="5" fill="#6B4630" />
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
      {photo?.src ? <img src={photo.src} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" /> : <Fallback />}
    </div>
  )
}
