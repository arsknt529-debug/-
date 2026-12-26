// 紙幣の図柄のように、細い線の重なりだけで描いた富士山と、手前の海（駿河湾）
const W = 1600, PEAK = 830, HALF = 470, LINES = 46
const ridge = (x) => {
  const u = Math.abs(x - PEAK) / HALF
  if (u >= 1) return 0
  // 平らな山頂と、裾へゆくほどなだらかになる稜線
  return u < 0.06 ? 0.965 + 0.012 * Math.sin(x / 5) : 0.975 * ((1 - u) / 0.94) ** 2.05
}
// 雪の下端。大小のぎざぎざを重ねた高さ（0=裾、1=山頂）
const zig = (x, w) => Math.abs(((x / w) % 1) * 2 - 1)
const snowline = (x) => 0.5 + 0.17 * zig(x, 47) + 0.07 * zig(x + 11, 29)
const line = (k) => {
  const f = k / LINES, out = []
  let pen = false
  for (let x = 0; x <= W; x += 3) {
    const p = ridge(x)
    // 山頂の雪：上のほうの線を、ぎざぎざに途切れさせて白く残す
    const snow = k < LINES && f * p > snowline(x)
    if (snow) { pen = false; continue }
    const y = 236 - k * 1.15 - f * p * 172 + (1 - f) * 2.2 * Math.sin(x / 34 + k * 0.9)
    out.push(`${pen ? 'L' : 'M'}${x} ${y.toFixed(1)}`)
    pen = true
  }
  return out.join('')
}
const paths = Array.from({ length: LINES + 1 }, (_, k) => line(k))

export const Fuji = ({ className = '' }) => (
  <svg viewBox={`0 0 ${W} 240`} preserveAspectRatio="xMidYMax slice" aria-hidden className={`pointer-events-none block w-full ${className}`} fill="none" stroke="currentColor">
    {paths.map((d, k) => <path key={k} d={d} vectorEffect="non-scaling-stroke" strokeWidth={k === LINES ? 1.2 : 0.55} />)}
  </svg>
)
