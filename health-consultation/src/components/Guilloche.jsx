// 証書や紙幣に使われる「彩紋」。細い線の重なりだけで描く、見出しの背景の模様です。
// [半径, 波の大きさ, 波の数, 線の本数] を外側から並べます
const BANDS = [[440, 46, 16, 9], [338, 52, 12, 10], [222, 56, 8, 10], [112, 48, 6, 8]]

const wave = (r, a, n, phase) => {
  const steps = 288
  const pts = Array.from({ length: steps }, (_, i) => {
    const t = (i / steps) * Math.PI * 2, d = r + a * Math.sin(n * t + phase)
    return `${(d * Math.cos(t)).toFixed(1)} ${(d * Math.sin(t)).toFixed(1)}`
  })
  return `M${pts.join('L')}Z`
}
const paths = BANDS.flatMap(([r, a, n, lines]) => Array.from({ length: lines }, (_, k) => wave(r, a, n, (k / lines) * Math.PI * 2)))

export const Guilloche = ({ className = '' }) => (
  <svg viewBox="-500 -500 1000 1000" aria-hidden className={`pointer-events-none absolute ${className}`} fill="none" stroke="currentColor" strokeWidth="0.9">
    {[494, 488, 390, 280, 168].map((r) => <circle key={r} r={r} />)}
    {paths.map((d, i) => <path key={i} d={d} vectorEffect="non-scaling-stroke" strokeWidth="0.55" />)}
  </svg>
)
