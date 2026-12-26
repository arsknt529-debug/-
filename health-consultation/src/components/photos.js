// src/assets/ に置いた写真を、ファイル名で呼び出せるようにします
const files = import.meta.glob('../assets/*.{jpg,jpeg,png,webp}', { eager: true, query: '?inline', import: 'default' })

// URL はそのまま、ファイル名は assets から探す。見つからなければ空（イラスト表示になります）
export const photoUrl = (src) => (/^(https?:|data:)/.test(src) ? src : files[`../assets/${src}`] ?? '')
