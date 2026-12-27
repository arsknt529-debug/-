const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const when = s => new Date(s).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'short', timeStyle: 'short' });

const SCRIPT = `
document.onclick = async e => {
  const d = e.target.dataset;
  if (!d.a || (d.a === 'drop' && !confirm('この申し込みを完全に削除しますか？'))) return;
  const r = await fetch('/admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: d.a, id: d.id }) }).catch(() => ({}));
  r.ok ? location.reload() : alert('保存できませんでした');
};
document.getElementById('up').onchange = async e => {
  const m = document.getElementById('upmsg'), bad = [];
  for (const f of e.target.files) {
    m.textContent = f.name + ' を送信中';
    const r = await fetch('/admin/photos/' + encodeURIComponent(f.name.replace(/\\.jpe?g$/i, '')), { method: 'PUT', headers: { 'content-type': 'image/jpeg' }, body: f }).catch(() => ({}));
    if (!r.ok) bad.push(f.name);
  }
  m.textContent = bad.length ? '入れられませんでした（名前・形式・3MB以内かをご確認ください）: ' + bad.join('、') : e.target.files.length + '枚を入れました。サイトへの反映に1分ほどかかることがあります。';
};`;

export function adminPage({ trials, posts, joins, photos }) {
  const html = `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>8countコミュニティ 管理</title>
<style>body{font:16px/1.7 "Hiragino Mincho ProN","Yu Mincho",serif;margin:24px auto;padding:0 16px;max-width:960px;color:#211916}h1,h2{color:#306cb2}h2{margin-top:44px}.i{border-top:1px solid #ddd8d5;padding:14px 0;overflow-wrap:anywhere;white-space:pre-line}.off{opacity:.5}button{font:inherit;min-height:44px;padding:0 16px;margin:6px 8px 0 0;border:1px solid #306cb2;background:#fff;color:#306cb2;cursor:pointer}</style>
<h1>8countコミュニティ 管理</h1><h2>体験・見学の申し込み</h2>
${trials.map(t => `<div class="i ${t.done ? 'off' : ''}"><b>${esc(t.name)}</b>　${esc(t.contact)}　${esc(t.store)}　対象：${esc(t.who)}　${when(t.stamp)}
${esc(t.note)}
<button data-a="done" data-id="${t.id}">${t.done ? '未対応に戻す' : '対応済みにする'}</button><button data-a="drop" data-id="${t.id}">削除</button></div>`).join('') || '<p>まだありません。</p>'}
<h2>集まりの参加希望</h2><p>朝さんぽ ${joins.e1 || 0}　親子ストレッチ ${joins.e2 || 0}　カフェ会 ${joins.e3 || 0}</p>
<h2>広場の参加人数</h2><p>${['はじめの一歩', 'ママ', '歩こう・走ろう', '筋トレ', '食と健康', 'からだを整える', '60代から', 'ご近所交流'].map((t, i) => `${t} ${joins['r' + (i + 1)] || 0}`).join('　')}</p>
<h2>サイトの写真</h2><p>写っている方の掲載許可を確認してから入れてください。ファイル名で場所が決まります。まとめて選べます。</p>
<p>${photos.map(([n, ok]) => `${n}.jpg ${ok ? '登録済み' : '<b>未登録</b>'}`).join('　')}</p>
<input type="file" id="up" accept="image/jpeg" multiple><p id="upmsg" role="status"></p>
<h2>投稿と返信</h2>
${posts.map(p => `<div class="i ${p.hidden ? 'off' : ''}"><b>${esc(p.name)}</b>　${when(p.stamp)}　報告 ${p.reports}件${p.hidden ? '　非表示中' : ''}
${esc(p.body)}
<button data-a="hide" data-id="${esc(p.id)}">${p.hidden ? '表示に戻す' : '非表示にする'}</button></div>`).join('') || '<p>まだありません。</p>'}
<script>${SCRIPT}</script></html>`;
  return new Response(html, { headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex',
  } });
}
