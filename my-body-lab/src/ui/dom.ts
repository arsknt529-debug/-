type Child = Node | string | null | undefined | false;
type Props = Record<string, string | boolean | ((e: Event) => void) | undefined>;

/** 要素を作る小さな関数。文字は必ずテキストとして入れる */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (typeof v === 'string') el.setAttribute(k, v);
  }
  el.append(...children.filter((c): c is Node | string => typeof c === 'string' || c instanceof Node));
  return el;
}
/** 自作SVGなど、コード内で作った固定の図だけに使う */
export function figure(markup: string): Element {
  const t = document.createElement('template');
  t.innerHTML = markup;
  return t.content.firstElementChild!;
}
/** 見出しを意図した位置で改行する */
export const lines = (parts: readonly string[]) => parts.map((p) => h('span', { class: 'line' }, p));
