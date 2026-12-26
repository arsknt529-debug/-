import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { categoryById } from './data/index.js'

// 画面は URL の # で管理します（ブラウザやLINEの「戻る」がそのまま使えます）
//   なし=トップ  #diet=トップ（悩みを1つ選んだ状態）  #trainer  #booking  #confirm  #done
export function parse(hash) {
  const id = hash.replace(/^#/, '')
  if (['trainer', 'booking', 'confirm', 'done'].includes(id)) return { screen: id, id }
  if (categoryById(id)) return { screen: 'home', id }
  return { screen: 'home', id: '' }
}
const read = () => parse(location.hash).id

export function useRouter() {
  const [id, setId] = useState(read)
  const stack = useRef([id])
  const scroll = useRef({})
  const restore = useRef(false)

  useEffect(() => {
    try { history.scrollRestoration = 'manual' } catch {}
    const onHash = () => {
      const next = read()
      const s = stack.current
      if (next === s.at(-1)) return
      if (next === s.at(-2)) { s.pop(); restore.current = true }
      else { s.push(next); restore.current = false }
      setId(next)
    }
    const onScroll = () => { scroll.current[stack.current.at(-1)] = window.scrollY }
    addEventListener('hashchange', onHash)
    addEventListener('popstate', onHash)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('hashchange', onHash)
      removeEventListener('popstate', onHash)
      removeEventListener('scroll', onScroll)
    }
  }, [])

  // 進んだら先頭へ、戻ったら元の位置へ
  const saved = useRef(0)
  const shown = useRef(null)
  if (restore.current) saved.current = scroll.current[id] ?? 0
  useLayoutEffect(() => {
    // トップの中で悩みを選んだときは、位置を動かさない（Home 側で案内する）
    const { screen } = parse(id)
    const stay = shown.current === null || (shown.current === screen && screen === 'home' && id)
    const backInHome = shown.current === 'home' && screen === 'home' && restore.current
    shown.current = screen
    if (stay || backInHome) { restore.current = false; return }
    window.scrollTo(0, restore.current ? saved.current : 0)
    if (!restore.current) document.querySelector('h1')?.focus({ preventScroll: true })
    restore.current = false
  }, [id])

  const go = useCallback((next) => { if (next !== read()) location.hash = next }, [])
  const replace = useCallback((next) => {
    const s = stack.current
    s[s.length - 1] = next
    history.replaceState(null, '', `#${next}`)
    setId(next)
  }, [])
  // 直接リンクで開いた場合など、履歴がないときは parent へ
  const back = useCallback((parent) => {
    if (stack.current.length < 2) return go(parent)
    const from = read()
    const to = stack.current.at(-2)
    history.back()
    setTimeout(() => { if (read() === from) location.hash = to }, 400)
  }, [go])

  return { route: parse(id), go, replace, back }
}
