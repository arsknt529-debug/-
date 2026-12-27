// 選択肢と結果のイラスト。体の数値から線画のSVGを作る（写真や外部素材は使わない）。
// 写真・イラスト素材に替えるときは IMAGES に「絵の名前: 画像パス」を書く（static/ に置き、同じサイトから読む）。
const IMAGES: Record<string, string> = {};

type P = readonly [number, number];
const f = (n: number) => Math.round(n * 10) / 10;

/** 点をなめらかに結ぶ（Catmull-Rom → ベジェ） */
function curve(p: readonly P[], move = 'M'): string {
  let d = `${move}${f(p[0]![0])} ${f(p[0]![1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, e = p[Math.min(p.length - 1, i + 2)]!;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

interface Body { shoulder: number; slope: number; bust: number; waist: number; waistY: number; hip: number; thigh: number; arm: number; bone: number }
const BODIES: Record<string, Body> = {
  S: { shoulder: 25, slope: 5, bust: 21, waist: 15, waistY: 90, hip: 22, thigh: 11, arm: 7.5, bone: 0 },
  W: { shoulder: 20, slope: 8, bust: 15.5, waist: 12, waistY: 101, hip: 24, thigh: 12, arm: 5.5, bone: 0.5 },
  N: { shoulder: 27, slope: 2, bust: 18, waist: 15.5, waistY: 97, hip: 20.5, thigh: 9.5, arm: 6, bone: 1 },
};
Object.assign(BODIES, {
  S1: BODIES.S,
  S2: { ...BODIES.S!, bust: 23, waist: 17, hip: 24, thigh: 12.5, arm: 8.5, slope: 7 },
  S3: { ...BODIES.S!, shoulder: 27, waist: 14, hip: 21, slope: 3, arm: 8, bone: 0.3 },
  W1: { ...BODIES.W!, hip: 26, thigh: 13, waist: 12.5 },
  W2: { ...BODIES.W!, shoulder: 18.5, bust: 14, hip: 19.5, thigh: 9, arm: 4.6, waist: 11.5 },
  W3: { ...BODIES.W!, hip: 21.5, thigh: 10, arm: 5, waistY: 98 },
  N1: BODIES.N,
  N2: { ...BODIES.N!, shoulder: 25.5, slope: 5, bust: 19, waist: 16.5, hip: 23, thigh: 11.5, arm: 7, bone: 0.6 },
  N3: { ...BODIES.N!, shoulder: 29.5, waist: 16, hip: 21.5, thigh: 11, arm: 8, bone: 0.9 },
});

const HAIR = '#6d5a4b', SKIN = '#ecd9c6', LINE = '#8a7462', WEAR = '#8d9b7c', DEEP = '#50583d', PAPER = '#fffdf8';

/** 正面の全身。中心 x=60、頭頂 y=8、足 y=236 */
function front(b: Body): string {
  const cx = 60, sy = 50;
  const side = (s: 1 | -1) => {
    const x = (n: number) => cx + s * n;
    const arm: P[] = [[x(b.shoulder - b.arm / 2 - 0.5), sy + b.slope + 4], [x(b.shoulder + 1), 78], [x(b.shoulder + 2.5), 100], [x(b.shoulder + 4), 124]];
    const leg = curve([[x(b.hip - 1), 122], [x(b.hip - 1.2), 140], [x(b.hip - 5), 166], [x(b.hip * 0.35 + 6.5), 184], [x(b.hip * 0.35 + 7), 198], [x(b.hip * 0.35 + 2), 228]])
      + curve([[x(b.hip * 0.35 - 3), 228], [x(b.hip * 0.35 - 3.5), 200], [x(b.hip * 0.35 - 2), 184], [x(Math.max(1, b.hip - 2 * b.thigh + 1)), 160], [x(0.6), 128]], 'L') + 'Z';
    return `<path d="${curve(arm)}" fill="none" stroke="${LINE}" stroke-width="${b.arm + 1.6}" stroke-linecap="round"/><path d="${curve(arm)}" fill="none" stroke="${SKIN}" stroke-width="${b.arm}" stroke-linecap="round"/>`
      + `<path d="${leg}" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/>`
      + `<path d="M${x(b.hip * 0.35 - 3)} 227 Q${x(b.hip * 0.35 - 3)} 235 ${x(b.hip * 0.35 + 4)} 236 Q${x(b.hip * 0.35 + 5)} 231 ${x(b.hip * 0.35 + 2)} 227Z" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/>`;
  };
  const outline = (s: 1 | -1): P[] => [
    [cx + s * 4.6, 33], [cx + s * 5, 44], [cx + s * (b.shoulder * 0.55), sy + b.slope * 0.35], [cx + s * (b.shoulder - 1), sy + b.slope + 2],
    [cx + s * (b.shoulder - b.arm + 0.5), 68], [cx + s * b.bust, 76], [cx + s * b.waist, b.waistY], [cx + s * b.hip, 120], [cx + s * (b.hip - 0.6), 128]];
  const r = outline(1), l = outline(-1).reverse();
  const torso = `${curve(r)}L60 133${curve(l, 'L')}Z`;
  const wear = `M${60 - b.shoulder * 0.42} ${sy + b.slope * 0.3}Q60 80 ${60 + b.shoulder * 0.42} ${sy + b.slope * 0.3}L${60 + b.shoulder * 0.62} ${sy + b.slope * 0.6}Q${60 + b.shoulder * 0.6} 66 ${60 + b.shoulder + 4} 74V127Q74 126 60 137Q46 126 ${60 - b.shoulder - 4} 127V74Q${60 - b.shoulder * 0.6} 66 ${60 - b.shoulder * 0.62} ${sy + b.slope * 0.6}Z`;
  const id = `c${[b.shoulder, b.slope, b.bust, b.waist, b.hip, b.arm].join('_').replaceAll('.', '-')}`;
  const collar = b.bone > 0 ? [1, -1].map((s) => `<path d="M${60 + s * 4} ${sy + 6}Q${60 + s * 10} ${sy + 3} ${60 + s * (b.shoulder * 0.66)} ${sy + b.slope + 2.5}" fill="none" stroke="${LINE}" stroke-width="${f(0.5 + b.bone * 0.8)}" stroke-linecap="round"/>`).join('') : '';
  return `<defs><clipPath id="${id}"><path d="${torso}"/></clipPath></defs>${side(1)}${side(-1)}`
    + `<path d="${torso}" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/><g clip-path="url(#${id})"><path d="${wear}" fill="${WEAR}"/></g>${collar}`
    + `<circle cx="60" cy="8" r="6" fill="${HAIR}"/><ellipse cx="60" cy="24" rx="10.5" ry="13" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/>`
    + `<path d="M49 25Q47 9 60 9.500Q73 9 71 25Q70 17 62 15Q53 16 49 25Z" fill="${HAIR}"/>`;
}

/** 横から見た上半身。depth は厚み */
function sideView(depth: number, bone: number): string {
  const back: P[] = [[52, 36], [51, 48], [45, 60], [43.5, 78], [48, 98], [43, 116], [44, 134]];
  const chest = 52 + depth;
  const frontLine: P[] = [[60, 134], [50 + depth * 0.62, 112], [50 + depth * 0.62, 98], [chest - 2, 87], [chest, 77], [chest - 3.5, 66], [66, 55], [60, 49], [59, 38]];
  return `<path d="${curve(back)}${curve(frontLine, 'L')}Z" fill="${WEAR}" stroke="${DEEP}" stroke-width="1"/>`
    + `<path d="${curve([[52, 32], [51, 48], [48, 55]])}L60 52${curve([[60, 50], [59, 42], [60, 34]], 'L')}Z" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/>`
    + `<ellipse cx="58" cy="22" rx="11.500" ry="13" fill="${SKIN}" stroke="${LINE}" stroke-width=".8"/><path d="M69 21l3 4-3 1z" fill="${SKIN}"/><path d="M66 11Q52 4 46 18Q44 30 50 34Q56 28 57 20Q63 18 66 11Z" fill="${HAIR}"/><circle cx="43" cy="17" r="5.500" fill="${HAIR}"/>`
    + `<path d="M54 60Q51 82 56 104Q58 118 62 128" fill="none" stroke="${LINE}" stroke-width="8.600" stroke-linecap="round"/><path d="M54 60Q51 82 56 104Q58 118 62 128" fill="none" stroke="${SKIN}" stroke-width="7" stroke-linecap="round"/>`
    + (bone ? `<path d="M50 57Q55 53 60 56M58 60l5-3" fill="none" stroke="${LINE}" stroke-width="1.400" stroke-linecap="round"/>` : '')
    + `<path d="M43 146H${chest}M43 143v6M${chest} 143v6" stroke="${DEEP}" stroke-width="1.200" fill="none"/>`;
}

/** 手首まわり */
function wrist(kind: string): string {
  const w = kind === 'S' ? 15 : kind === 'W' ? 11 : 14, bump = kind === 'N' ? 4.5 : kind === 'W' ? 0.8 : 0;
  const right: P[] = [[60 + w + 5, 150], [60 + w + 2, 120], [60 + w, 98], [60 + w + bump, 90], [60 + w, 82], [60 + w + 4, 70]];
  const left: P[] = [[60 - w - 5, 150], [60 - w - 2, 120], [60 - w, 98], [60 - w - bump * 0.5, 90], [60 - w, 82], [60 - w - 3, 70]];
  const finger = (x: number, top: number, lean: number) => `<path d="M${x} 52L${x + lean} ${top}" stroke="${LINE}" stroke-width="9.400" stroke-linecap="round"/><path d="M${x} 54L${x + lean} ${top}" stroke="${SKIN}" stroke-width="8" stroke-linecap="round"/>`;
  const cross = kind === 'S' ? '<ellipse cx="100" cy="100" rx="11" ry="10"' : kind === 'W' ? '<ellipse cx="100" cy="100" rx="12" ry="6"' : '<rect x="88" y="92" width="24" height="16" rx="4.5"';
  return finger(45, 22, -4) + finger(54.500, 14, -1) + finger(64.500, 16, 1) + finger(74, 26, 4)
    + `<path d="M80 72L94 52" stroke="${LINE}" stroke-width="10.400" stroke-linecap="round"/><path d="M78 75L94 52" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="${curve(right)}Q82 58 79 46H41Q38 58 ${60 - w - 3} 70${curve([...left].reverse(), 'L')}Z" fill="${SKIN}"/>`
    + `<path d="${curve(right)}L80 66M41 50Q39 60 ${60 - w - 3} 70${curve([...left].reverse(), 'L')}" fill="none" stroke="${LINE}" stroke-width=".9"/>`
    + (kind === 'N' ? `<circle cx="70" cy="90" r="4.500" fill="none" stroke="${LINE}" stroke-width="1.200"/><path d="M56 78V62M65 78V62M49 76L47 63" stroke="${LINE}" stroke-width="1" stroke-linecap="round"/>` : '')
    + `<path d="M${60 - w - 3} 100H${60 + w + 5}" stroke="${DEEP}" stroke-width="1" stroke-dasharray="3 3"/><g>${cross} fill="${WEAR}" stroke="${DEEP}" stroke-width="1"/></g>`;
}

const svg = (viewBox: string, inner: string, cls = '') => `<svg class="art ${cls}" viewBox="${viewBox}" aria-hidden="true" focusable="false">${inner}</svg>`;

export function artMarkup(name: string, cls = ''): string {
  if (IMAGES[name]) return `<img class="art ${cls}" src="${IMAGES[name]}" alt="">`;
  const [kind, key = 'S'] = name.split(':') as [string, string?];
  const b = BODIES[key] ?? BODIES.S!;
  switch (kind) {
    case 'side': return svg('18 4 84 150', sideView(key === 'S' ? 28 : key === 'W' ? 18 : 22, key === 'N' ? 1 : 0), cls);
    case 'collar': case 'shoulder': {
      const mark = kind === 'shoulder' ? `<path d="${curve([[60 - b.shoulder - 1, 52 + b.slope + 4], [60 - b.shoulder * 0.6, 47 + b.slope * 0.4], [54, 45]])}${curve([[66, 45], [60 + b.shoulder * 0.6, 47 + b.slope * 0.4], [60 + b.shoulder + 1, 52 + b.slope + 4]])}" fill="none" stroke="${DEEP}" stroke-width="1.600" stroke-linecap="round"/>` : '';
      return svg('22 2 76 76', front(b) + mark, cls);
    }
    case 'wrist': return svg('28 4 90 148', wrist(key), cls);
    case 'waist': return svg('20 38 80 98', front(b) + (key === 'N' ? `<path d="M24 84V110M96 84V110" stroke="${DEEP}" stroke-width="1.400" stroke-dasharray="3 3"/>` : `<path d="M22 ${b.waistY}H98" stroke="${PAPER}" stroke-width="3"/><path d="M22 ${b.waistY}H98" stroke="${DEEP}" stroke-width="1.400" stroke-dasharray="4 3"/>`), cls);
    case 'type': return svg('20 38 80 112', front(b), cls);
    default: return svg('18 0 84 240', front(b), cls);
  }
}

/** トップの絵。アーチ窓と植物、3人の立ち姿 */
export function heroMarkup(): string {
  const leaf = (x: number, y: number, r: number, s = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0Q9 -14 0 -34Q-9 -14 0 0Z" fill="#a9b598" stroke="#788469" stroke-width=".8"/>`;
  const plant = (x: number, flip: number) => `<g transform="translate(${x} 262) scale(${flip} 1)"><path d="M0 0Q-4 -50 6 -104" fill="none" stroke="#788469" stroke-width="1.400"/>${leaf(-1, -22, -58)}${leaf(-1, -34, 52)}${leaf(0, -52, -50)}${leaf(1, -66, 50, 0.9)}${leaf(3, -84, -40, 0.8)}${leaf(6, -100, 14, 0.8)}<path d="M-13 -4H13L10 22H-10Z" fill="#c9a58b"/></g>`;
  const person = (key: string, x: number, s: number) => `<g transform="translate(${x} ${284 - 236 * s}) scale(${s})">${front(BODIES[key]!)}</g>`;
  return svg('0 0 340 300', `<path d="M50 290V132A120 120 0 0 1 290 132V290Z" fill="#e9dfd0"/><path d="M62 290V134A108 108 0 0 1 278 134V290Z" fill="#f3ece1"/><circle cx="222" cy="92" r="26" fill="#fffdf8"/><path d="M62 236Q120 206 176 232T278 222V290H62Z" fill="#dfe3d3"/>${person('S1', 62, 0.88)}${person('N1', 172, 0.9)}${person('W1', 114, 0.94)}${plant(40, 1)}${plant(300, -1)}<path d="M14 290H326" stroke="#c9b9a4" stroke-width="1"/>`, 'hero-art');
}
