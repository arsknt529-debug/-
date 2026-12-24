{
const PREVIEW = document.body.dataset.mode === 'preview';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k) { try { return localStorage[k] || ''; } catch { return ''; } }, set(k, v) { try { localStorage[k] = v; } catch {} } };

// 1〜4は旧サイトと同じ番号
const TOPICS = ['すべて', '子育てと運動', '60代からの健康', '定年後の暮らし', '食と暮らし', '発達と個性'];
const ROOMS = [
  [1, 'r-roller', '自分の時間のつくり方から'],
  [2, 'r-ball', 'むりなく続ける工夫を'],
  [3, 'r-balls', '平日の朝の、新しい楽しみ'],
  [4, 'r-shelf', 'いつもの食卓を見せ合う'],
  [5, 'r-plant', '子どもも大人も、その人らしく'],
];
const COLORS = ['#306cb2', '#357a3f', '#211916', '#b83c78', '#e4edf7'];
const MOODS = [['元気', 'M12 24q8 10 16 0'], ['ふつう', 'M13 27h14'], ['おつかれ', 'M13 29q7-6 14 0'], ['動いた', 'M12 23h16q-2 9-8 9t-8-9z'], ['休む日', 'M17 28h6']];
const SAMPLES = [
  ['さき', '子どもが寝たあと、やっと自分の時間。今日はリビングでスクワットを10回だけ。みなさんは、いつ運動の時間をつくっていますか？', 1],
  ['みどり', '62歳、朝の散歩を始めて3週間。三島の川沿いで、毎朝同じ人と「おはよう」を交わすのが楽しみになってきました。', 2],
  ['けんさん', '定年を迎えて、平日の朝がぽっかり空きました。沼津で、散歩のあとにコーヒーを飲みながら話せる人がいたら嬉しいです。', 3],
  ['あお', '一人分の朝ごはん、ついつい同じものばかり。最近はお味噌汁に昨日の残り野菜を入れています。みなさんの定番も教えてください。', 4],
  ['そら', 'にぎやかな場所が苦手な息子と、人の少ない時間に公園へ。ブランコを10回こげた日は、二人でハイタッチしています。', 5],
].map(([name, body, topic], i) => ({ id: 's' + (i + 1), kind: 'post', name, body, topic, example: true }));
const EVENTS = [
  ['川沿いを歩く、朝さんぽ', '三島市　朝・40分', '源兵衛川のほとりを、会話ができる速さで。短い距離だけの参加も歓迎です。'],
  ['親子でゆるストレッチ', '清水町　午前・30分', 'マットの上で背伸びから。途中で席を外しても大丈夫です。'],
  ['これからを話すカフェ会', '沼津市　午後・60分', '飲み物を片手に語り合いましょう。聞くだけでも歓迎です。'],
];

let items = [], topic = 0, mineOnly = false, busy = false;
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });

const fake = {
  list: [],
  send(d) {
    if (d.kind === 'delete') this.list = this.list.filter(x => x.id !== d.parent && x.parent !== d.parent);
    else if (d.kind !== 'report') this.list.unshift({ ...d, id: 'p' + Date.now() + Math.random(), stamp: new Date().toISOString(), mine: true });
  },
};
async function load() {
  if (PREVIEW) { items = [...fake.list]; return; }
  const r = await fetch('api', { cache: 'no-store' });
  if (!r.ok) throw Error();
  items = await r.json();
}
async function call(url, data) {
  if (PREVIEW) { if (url === 'api') fake.send(data); return ''; }
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
    if (r.ok) return '';
    return r.status === 429 ? '短い時間に送信が続きました。少し待ってからお試しください。' : '入力内容をご確認ください。';
  } catch { return '通信エラーです。電波の良い場所で、もう一度お試しください。'; }
}
async function act(data) {
  if (busy) return '処理中です。';
  busy = true;
  const e = await call('api', data);
  if (!e) await load().catch(() => {});
  busy = false;
  $('err').textContent = e;
  render();
  return e;
}
const of = (kind, parent) => items.filter(x => x.kind === kind && x.parent === parent);

function render() {
  const day = today(), moods = of('mood', day), my = moods.find(x => x.mine);
  $('moods').innerHTML = MOODS.map(([t, d], i) => {
    const n = moods.filter(x => x.topic === i + 1).length;
    return `<button data-mood="${i + 1}" aria-pressed="${my?.topic === i + 1}"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path d="${i === 4 ? 'M11 18h5M24 18h5' : 'M14 16v1M26 16v1'}"/><path d="${d}"/></svg>${t}<small>${n}人</small></button>`;
  }).join('');
  if (my) $('moodmsg').textContent = `今日は${moods.length}人が押しました。教えてくれて、ありがとうございます。`;

  $('chips').innerHTML = TOPICS.map((t, i) => `<button data-topic="${i}" aria-pressed="${!mineOnly && topic === i}">${t}</button>`).join('');
  $('feedtitle').textContent = mineOnly ? '自分の投稿' : topic ? TOPICS[topic] : 'みんなの声';
  const posts = [...items.filter(x => x.kind === 'post'), ...SAMPLES].filter(p => mineOnly ? p.mine : !topic || p.topic === topic);
  $('posts').innerHTML = posts.map(p => {
    const hearts = of('heart', p.id), h = hearts.find(x => x.mine), replies = of('reply', p.id).reverse();
    const when = p.example ? '投稿例' : new Date(p.stamp).toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' });
    return `<article><div class="by"><i style="background:${COLORS[p.topic - 1] || COLORS[0]};color:${p.topic === 5 ? '#211916' : '#fff'}">${esc([...p.name][0])}</i><b>${esc(p.name)}</b>${when}<span>${esc(TOPICS[p.topic])}</span></div>
<p>${esc(p.body)}</p><div class="tools"><button data-heart="${esc(p.id)}" class="${h ? 'on' : ''}" aria-pressed="${!!h}">わかる ${hearts.length}</button><button data-reply="${esc(p.id)}">返信 ${replies.length}</button>${p.example ? '' : p.mine ? `<button class="far" data-del="${esc(p.id)}">削除</button>` : `<button class="far" data-report="${esc(p.id)}">報告</button>`}</div>
${replies.map(r => `<div class="reply"><button ${r.mine ? 'data-del' : 'data-report'}="${esc(r.id)}">${r.mine ? '削除' : '報告'}</button><b>${esc(r.name)}</b><p>${esc(r.body)}</p></div>`).join('')}</article>`;
  }).join('') || '<p style="padding:28px 0">まだ投稿はありません。最初のひとことを待っています。</p>';

  $('events').innerHTML = EVENTS.map(([t, w, d], i) => {
    const j = of('join', 'e' + (i + 1)), m = j.find(x => x.mine);
    return `<div class="ev"><b>${t}</b><span>${w}</span><p>${d}</p><button data-join="e${i + 1}" class="${m ? 'on' : ''}" aria-pressed="${!!m}">${m ? '希望を送りました' : '行ってみたい'}（${j.length}）</button></div>`;
  }).join('');
}

const dlg = $('dlg');
function open(html) { $('dlgbody').innerHTML = html; dlg.showModal(); }
function writeForm(parent) {
  const p = parent && [...items, ...SAMPLES].find(x => x.id === parent);
  open(`<h2 id="dlgtitle">${p ? '返信する' : 'ひとこと話す'}</h2>${p ? `<p>${esc(p.body)}</p>` : ''}<form id="w">
<label for="w-name">ニックネーム</label><input id="w-name" required maxlength="16" value="${esc(store.get('nick'))}">
${p ? '' : `<label for="w-topic">話題</label><select id="w-topic">${TOPICS.slice(1).map((t, i) => `<option value="${i + 1}" ${topic === i + 1 ? 'selected' : ''}>${t}</option>`).join('')}</select>`}
<label for="w-body">メッセージ</label><textarea id="w-body" required maxlength="500" placeholder="短くても大丈夫です">${p ? '' : esc(store.get('draft'))}</textarea>
<p>だれでも読める場所です。本名、連絡先、詳しい病歴は書かないでください。</p><p id="w-err" role="alert"></p><button class="btn">${p ? '返信する' : '投稿する'}</button></form>`);
  if (!p) $('w-body').oninput = e => store.set('draft', e.target.value);
  $('w').onsubmit = async e => {
    e.preventDefault();
    const name = $('w-name').value.trim(), body = $('w-body').value.trim();
    if (!name || !body) { $('w-err').textContent = 'ニックネームとメッセージを入力してください。'; return; }
    const err = await act({ kind: p ? 'reply' : 'post', parent: parent || '', name, body, topic: p ? p.topic : Number($('w-topic').value) });
    if (err) { $('w-err').textContent = err; return; }
    store.set('nick', name);
    if (!p) { store.set('draft', ''); topic = 0; mineOnly = false; render(); }
    dlg.close();
    if (!p) $('voices').scrollIntoView();
  };
}
function confirmBox(title, text, label, data) {
  open(`<h2 id="dlgtitle">${title}</h2><p>${text}</p><p id="w-err" role="alert"></p><button class="btn" id="yes">${label}</button>`);
  $('yes').onclick = async () => {
    const e = await act(data);
    if (e) { $('w-err').textContent = e; return; }
    if (data.kind === 'report') $('dlgbody').innerHTML = '<h2 id="dlgtitle">報告を受け付けました</h2><p>運営が内容を確認します。</p>';
    else dlg.close();
  };
}
const toggle = (kind, parent) => { const m = of(kind, parent).find(x => x.mine); return act(m ? { kind: 'delete', parent: m.id } : { kind, parent }); };

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('post' in d) writeForm('');
  else if (d.reply) writeForm(d.reply);
  else if (d.heart) toggle('heart', d.heart);
  else if (d.join) toggle('join', d.join);
  else if (d.mood) {
    const day = today(), m = of('mood', day).find(x => x.mine), n = Number(d.mood);
    if (m?.topic === n) return;
    (async () => { if (m && await act({ kind: 'delete', parent: m.id })) return; await act({ kind: 'mood', parent: day, topic: n }); })();
  }
  else if (d.topic || d.room) { topic = Number(d.topic || d.room); mineOnly = false; render(); if (d.room) $('voices').scrollIntoView(); }
  else if (d.del) confirmBox('削除しますか？', '投稿を削除すると、その返信も削除されます。', '削除する', { kind: 'delete', parent: d.del });
  else if (d.report) confirmBox('この投稿を報告しますか？', '傷つく表現や個人情報など、困った投稿を運営に知らせます。', '報告する', { kind: 'report', parent: d.report });
});
$('close').onclick = () => dlg.close();
$('mine').onclick = () => { mineOnly = true; render(); $('voices').scrollIntoView(); };

const big = on => { document.documentElement.classList.toggle('big', on); $('calm').setAttribute('aria-pressed', on); $('calm').textContent = on ? '文字を戻す' : '文字を大きく'; store.set('big', on ? '1' : ''); };
$('calm').onclick = () => big(!document.documentElement.classList.contains('big'));
big(store.get('big') === '1');

const slide = n => $('reel').scrollBy({ left: n * ($('reel').firstElementChild.offsetWidth + 16), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
$('reel').onkeydown = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); slide(n); } };

$('trialform').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button'), data = Object.fromEntries(new FormData(f));
  b.disabled = true;
  const err = await call('api/trial', data);
  b.disabled = false;
  $('trialmsg').textContent = err || (PREVIEW ? 'プレビューのため、実際には送信されていません。' : '受け付けました。担当者からのご連絡をお待ちください。');
  if (!err) f.reset();
};

$('roomlist').innerHTML = ROOMS.map(([n, img, t]) => `<button data-room="${n}"><img src="photos/${img}.jpg" alt="" loading="lazy"><span><b>${TOPICS[n]}</b>${t}</span></button>`).join('');
$('preview').hidden = !PREVIEW;
render();
load().then(render).catch(() => { $('err').textContent = '投稿を読み込めませんでした。ページを更新してください。'; });
}
