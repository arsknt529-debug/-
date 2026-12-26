import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { brandSettings } from './data/index.js'

for (const [k, v] of Object.entries(brandSettings.colors)) {
  document.documentElement.style.setProperty(`--color-${k}`, v)
}
const start = (saved) => createRoot(document.getElementById('root')).render(<App saved={saved ?? {}} />)

// Artifact上でページが更新されたときに、選択した日時だけを引き継ぐための仕組みです。
// 氏名・連絡先・相談内容は対象にしていません。通常のWebサーバーでは何もしません。
const hot = window.claude?.hot
if (hot?.ready) hot.ready(start)
else start(hot?.data)
