{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k) { try { return localStorage['eitoka-' + k] || ''; } catch { return ''; } }, set(k, v) { try { localStorage['eitoka-' + k] = v; } catch {} } };
const parse = (s, d) => { try { return JSON.parse(s) || d; } catch { return d; } };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const RIGHT = ic('M5 12h14m-7-7 7 7-7 7'), LEFT = ic('M19 12H5m7 7-7-7 7-7'), CHECK = ic('m5 12.500 4.500 4.500L19 7.500'), HEART = ic('M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 6.500a4.500 4.500 0 0 1 9 2c0 3-2 6.500-9 11.500Z'), BUBBLE = ic('M4 18V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8z'), KEEP = ic('m18 21-6-4-6 4V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z');

// 8つの広場: 名前 / 一言 / 説明 / 話題 / 写真 / 写真の位置
const H = [null,
  { a: 'はじめの一歩', line: '何から始めたらいいか、わからなくても。', d: '三日坊主でも、運動が何年ぶりでも。「やってみようかな」と思った今日が、はじまりの日です。小さな一歩を、ここに置いていってください。', tags: ['今日の一歩', 'はじめまして', '三日坊主から'], pic: 'img/p1.jpg', pos: '50% 60%' },
  { a: 'ママの', line: '自分のことは、いつも後まわし。そんな日に。', d: '子どもの寝かしつけのあと、やっと座れた5分間に。がんばりすぎなくていい話を、同じ毎日を過ごす人と。', tags: ['子育てと運動', '発達と個性', '自分の時間'], pic: 'img/p2.jpg', pos: '50% 40%' },
  { a: '歩こう・走ろう', line: 'ひとりの散歩道が、誰かとつながる。', d: '川沿いの朝、仕事帰りのひと駅、ゆっくりのジョギング。歩いた道や見つけた景色を、持ち寄る広場です。', tags: ['朝さんぽ', '川沿いの道', 'ゆっくりラン'], pic: 'img/p3.jpg', pos: '50% 60%' },
  { a: '筋トレ', line: '昨日より、あと一回。', d: '重さや回数を競うための場所ではありません。昨日の自分より、あと一回。続ける工夫も、うまくいかない日も話しましょう。', tags: ['自宅でトレ', 'フォーム相談', 'はじめての器具'], pic: 'photos/together.jpg', pos: '58% 40%' },
  { a: '食と健康の', line: 'おいしいから、続けられる。', d: '量や体重の話ではなく、おいしかったものの話を。いつもの食卓、旬の野菜、ひと皿の工夫を見せ合いましょう。', tags: ['食と暮らし', '朝ごはん', 'アサイーボウル'], pic: 'img/p5.jpg', pos: '50% 55%' },
  { a: 'からだを整える', line: '深呼吸ひとつから、はじめよう。', d: '肩の重さ、眠りの浅さ、なんとなくの疲れ。ゆるめる、伸ばす、休む。整え方は人それぞれです。', tags: ['肩と腰', 'ストレッチ', 'よく眠る'], pic: 'img/p6.jpg', pos: '50% 35%' },
  { a: '60代からの', line: 'これからの毎日が、いちばん楽しみ。', d: '行きたい場所へ、自分の足で。旅のこと、散歩のこと、時間ができた平日の朝のこと。これからの話をしましょう。', tags: ['60代からの健康', '定年後の暮らし', '旅とおでかけ'], pic: 'img/p7.jpg', pos: '50% 35%' },
  { a: 'ご近所交流', line: 'はじめまして、から始まるご近所さん。', d: 'おいしいコーヒーの店、好きな道、小さな困りごと。すぐ近くに住んでいる誰かと、ゆるやかにつながる広場です。', tags: ['カフェの話', 'まちの話', 'なんでも雑談'], pic: 'img/p8.jpg', pos: '50% 40%' },
];
const full = n => H[n].a + '広場';
const MOODS = [['元気', 'M12 24q8 10 16 0'], ['ふつう', 'M13 27h14'], ['おつかれ', 'M13 29q7-6 14 0'], ['動いた', 'M12 23h16q-2 9-8 9t-8-9z'], ['休む日', 'M17 28h6']];
const SAMPLES = [
  ['さき', '子どもが寝たあと、やっと自分の時間。今日はリビングでスクワットを10回だけ。みなさんは、いつ運動の時間をつくっていますか？ #子育てと運動', 2],
  ['みどり', '62歳、朝の散歩を始めて3週間。三島の川沿いで、毎朝同じ人と「おはよう」を交わすのが楽しみになってきました。 #朝さんぽ', 3],
  ['けんさん', '定年を迎えて、平日の朝がぽっかり空きました。沼津で、散歩のあとにコーヒーを飲みながら話せる人がいたら嬉しいです。 #定年後の暮らし', 7],
  ['あお', '一人分の朝ごはん、ついつい同じものばかり。最近はお味噌汁に昨日の残り野菜を入れています。みなさんの定番も教えてください。 #食と暮らし', 5],
  ['そら', 'にぎやかな場所が苦手な息子と、人の少ない時間に公園へ。ブランコを10回こげた日は、二人でハイタッチしています。 #発達と個性', 2],
  ['はる', '運動は高校の体育以来です。新しい靴を買って、今日は玄関の前まで。明日は角のポストまで行ってみます。 #今日の一歩', 1],
  ['たけ', '腕立て、ひざをついて5回。先月は3回でした。誰にも言っていなかったので、ここで言わせてください。 #自宅でトレ', 4],
  ['ゆき', '夜、スマホを置いて3回だけ深呼吸。それだけで、肩が少し下りる気がします。 #よく眠る', 6],
  ['まさ', '引っ越してきて半年。近所で、ひとりでも入りやすい喫茶店を探しています。 #カフェの話', 8],
].map(([name, body, topic], i) => ({ id: 's' + (i + 1), kind: 'post', name, body, topic, example: true }));
const EVENTS = [
  ['川沿いを歩く、朝さんぽ', '三島市', '朝・40分', '源兵衛川のほとりを、会話ができる速さで。短い距離だけの参加も歓迎です。', [3, 1]],
  ['親子でゆるストレッチ', '清水町', '午前・30分', 'マットの上で背伸びから。途中で席を外しても大丈夫です。', [2, 6]],
  ['これからを話すカフェ会', '沼津市', '午後・60分', '飲み物を片手に語り合いましょう。聞くだけでも歓迎です。', [7, 8]],
];
const MOVES = ['背すじを、すっと伸ばす', '鼻から、息を吸う', '口から、ゆっくり吐く', '肩を、耳へ近づける', '肩を、すとんと下ろす', '顔を、ゆっくり右へ', '顔を、ゆっくり左へ', '正面に戻って、深呼吸'];

const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let items = [], topic = 0, mineOnly = false, busy = false, room = 0, shown = 6, owner = false;
let seen = parse(store.get('seen'), {}), saved = parse(store.get('saved'), []);
const since = {}; // 開いた広場で「新しい」と示す基準の時刻

// ---- 保存先。artifact: Claudeの共有データ / site: 自社サーバーの api / どちらもなければこの端末だけ
const local = {
  list: parse(store.get('local'), []), note: '',
  send(d) {
    if (d.kind === 'delete') this.list = this.list.filter(x => x.id !== d.parent && x.parent !== d.parent);
    else this.list.unshift({ ...d, id: nid(), stamp: new Date().toISOString(), mine: true });
    store.set('local', JSON.stringify(this.list)); items = [...remote, ...this.list]; return '';
  },
  trial: () => '',
};
let remote = [], back = null;
const site = {
  async load() { const r = await fetch('api', { cache: 'no-store' }); if (!r.ok) throw Error(); items = await r.json(); },
  async post(url, d) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      return r.ok ? '' : r.status === 429 ? '短い時間に送信が続きました。少し待ってからお試しください。' : '入力内容をご確認ください。';
    } catch { return '通信エラーです。電波の良い場所で、もう一度お試しください。'; }
  },
  async send(d) { const e = await this.post('api', d); if (!e) await this.load().catch(() => {}); return e; },
  trial(d) { return this.post('api/trial', d); },
};
function shared(db, uid) {
  const own = {}; let known = false, queue = Promise.resolve();
  const read = s => {
    const out = [], rep = {};
    for (const doc of s.docs) {
      const all = doc.data().i || {};
      if (doc.id === uid) { Object.assign(own, all); known = true; }
      for (const [id, x] of Object.entries(all)) if (x && !x.del && typeof x.kind === 'string') {
        if (x.kind === 'report') (rep[x.parent] ??= new Set()).add(doc.id);
        else out.push({ kind: x.kind, parent: String(x.parent || ''), name: String(x.name || ''), body: String(x.body || ''), topic: Math.min(8, Math.max(1, x.topic | 0)), stamp: String(x.stamp || ''), id, who: doc.id, mine: doc.id === uid });
      }
    }
    for (const x of out) { x.reports = rep[x.id]?.size || 0; x.hidden = x.reports >= 3 && !owner; }
    remote = out.filter(x => !x.hidden).sort((a, b) => a.stamp < b.stamp ? 1 : -1); items = [...remote, ...local.list];
  };
  const write = (who, i) => queue = queue.catch(() => {}).then(async () => {
    const ref = db.doc('members/' + who), s = await ref.get();
    await (s.exists ? ref.update({ i }) : ref.set({ i }));
  });
  return {
    read,
    async send(d) {
      try {
        if (d.kind === 'delete') {
          const x = remote.find(y => y.id === d.parent);
          await write(x?.who || uid, { [d.parent]: { del: 1, name: '', body: '', kind: 'gone' } });
          remote = remote.filter(y => y.id !== d.parent && y.parent !== d.parent);
        } else {
          const id = nid(), x = { kind: d.kind, parent: d.parent || '', name: d.name || '', body: d.body || '', topic: d.topic || 0, stamp: new Date().toISOString() };
          await write(uid, { [id]: x });
          if (d.kind !== 'report' && !remote.some(y => y.id === id)) remote.unshift({ ...x, id, who: uid, mine: true });
        }
        items = [...remote, ...local.list]; return '';
      } catch (e) { return e?.code === 'quota_exceeded' ? '広場の保存容量がいっぱいです。' : '保存できませんでした。少し待ってから、もう一度お試しください。'; }
    },
    async trial(d) {
      try { const ref = db.doc('trials/' + uid), s = await ref.get(), t = { t: { [nid()]: { ...d, stamp: new Date().toISOString() } } }; await (s.exists ? ref.update(t) : ref.set(t)); return ''; }
      catch { return '送信できませんでした。お急ぎの方は 080-6762-7829 へお電話ください。'; }
    },
    trials: async () => (await db.collection('trials').get()).docs.flatMap(x => Object.values(x.data().t || {})).sort((a, b) => a.stamp < b.stamp ? 1 : -1),
  };
}
const note = t => { $('note').textContent = t; $('note').hidden = !t; };
async function connect() {
  if (document.body.dataset.mode === 'site') {
    back = site; $('privacy').textContent = '';
    await site.load().then(render).catch(() => { $('err').textContent = '投稿を読み込めませんでした。ページを更新してください。'; });
    return;
  }
  items = [...local.list]; render();
  try {
    const db = await window.claude?.use?.('db'), user = db && await window.claude.use('user');
    const uid = user && await user.id();
    if (!db || !uid) return note('お試し表示です。投稿や参加は、この端末の中だけに残ります。');
    owner = await user.isOwner().catch(() => false);
    const can = await user.can('data.write').catch(() => true) !== false, s = shared(db, uid);
    if (can) back = s; else note('いまは読むための表示です。投稿や参加は、この端末の中だけに残ります。');
    $('privacy').textContent = '画面に出るのはニックネームだけですが、投稿や参加の記録には利用者を区別する番号がつきます。';
    db.collection('members').limit(1000).onSnapshot(x => { s.read(x); render(); }, () => note('広場とのつながりが切れました。ページを開き直してください。'));
  } catch { note('お試し表示です。投稿や参加は、この端末の中だけに残ります。'); }
}
async function act(d) {
  if (busy) return '処理中です。もう一度押してください。';
  busy = true;
  const e = await (back || local).send(d);
  busy = false; $('err').textContent = e; render(); return e;
}

// ---- 数える
const of = (kind, parent) => items.filter(x => x.kind === kind && x.parent === parent);
const posts = () => [...items.filter(x => x.kind === 'post'), ...SAMPLES];
const joinedList = () => [1, 2, 3, 4, 5, 6, 7, 8].filter(n => of('join', 'r' + n).some(x => x.mine));
const recent = () => new Date(Date.now() - 7 * 864e5).toISOString();
const fresh = n => items.filter(x => x.kind === 'post' && x.topic === n && !x.mine && x.stamp > (seen[n] || recent())).length;
const FACES = ['M9 19q5 5 10 0M10 13v1M18 13v1M6 12Q8 5 14 5T22 12', 'M10 19q4 3 8 0M10 14h2M16 14h2M6 13C6 4 22 4 22 13M22 13l1 7M6 13l-1 7', 'M10 19q4 4 8 0M10 13v1M18 13v1M7 10q7-3 14 0'];
const faces = n => { const k = of('join', 'r' + n).length; return `<span class="faces">${FACES.slice(0, Math.min(3, k)).map(f => `<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13"/><path d="${f}"/></svg>`).join('')}<small>${k ? `${k}人が参加` : 'これから集まる'}</small></span>`; };
const when = p => { if (p.example) return '投稿例'; const m = (Date.now() - new Date(p.stamp)) / 6e4; return m < 1 ? 'たった今' : m < 60 ? Math.floor(m) + '分前' : m < 1440 ? Math.floor(m / 60) + '時間前' : new Date(p.stamp).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' }); };
const rich = t => esc(t).replace(/(^|[^&\w])#([^\s#&;、。,.!?！？「」()（）]{1,20})/g, '$1<button class="tag" data-tag="$2">#$2</button>');

// ---- 描く
$('cards').innerHTML = H.slice(1).map((h, i) => { const n = i + 1; return `<a class="card c${n}" href="#hiroba-${n}" data-n="${n}"><span class="pic"><img src="${h.pic}" alt="" loading="lazy" style="object-position:${h.pos}"></span>${drawing(n)}<span class="no">0${n}</span><span class="nm"><b>${h.a}</b><i>広場</i></span><span class="ln">${h.line}</span><span class="ft"><span data-f="${n}"></span><i class="go">${RIGHT}</i></span><span class="mk" data-in="${n}" hidden>${CHECK}参加中</span><span class="new" data-new="${n}" hidden></span></a>`; }).join('');

const article = (p, inRoom) => {
  const hearts = of('heart', p.id), h = hearts.some(x => x.mine), replies = of('reply', p.id).reverse(), isNew = !p.example && !p.mine && inRoom && p.stamp > (since[inRoom] || '9');
  return `<article class="post c${p.topic}${isNew ? ' isnew' : ''}"><div class="by"><i>${esc([...p.name][0])}</i><b>${esc(p.name)}</b><span>${when(p)}</span>${inRoom ? '' : `<a href="#hiroba-${p.topic}">${full(p.topic)}</a>`}</div><p>${rich(p.body)}</p>
<div class="tools"><button data-heart="${esc(p.id)}" aria-pressed="${h}">${HEART}わかる${hearts.length ? ' ' + hearts.length : ''}</button><button data-reply="${esc(p.id)}">${BUBBLE}返信${replies.length ? ' ' + replies.length : ''}</button><button data-save="${esc(p.id)}" aria-pressed="${saved.includes(p.id)}">${KEEP}${saved.includes(p.id) ? '保存済み' : '保存'}</button>${p.example ? '' : p.mine || owner ? `<button class="far" data-del="${esc(p.id)}">削除</button>` : ''}${p.example || p.mine ? '' : `<button class="far" data-report="${esc(p.id)}">報告${owner && p.reports ? p.reports : ''}</button>`}</div>
${replies.map(r => `<div class="reply"><b>${esc(r.name)}</b><small>${when(r)}</small><p>${rich(r.body)}</p>${r.mine || owner ? `<button data-del="${esc(r.id)}">削除</button>` : ''}${r.mine ? '' : `<button data-report="${esc(r.id)}">報告</button>`}</div>`).join('')}</article>`;
};
const eventBox = i => { const [t, w, k, d] = EVENTS[i], j = of('join', 'e' + (i + 1)), m = j.some(x => x.mine); return `<div class="ev"><p class="w"><b>${w}</b>${k}</p><h3>${t}</h3><p>${d}</p><button data-join="e${i + 1}" aria-pressed="${m}">${m ? CHECK + '希望を送りました' : '行ってみたい'}${j.length ? `　${j.length}人` : ''}</button></div>`; };
const put = (el, html) => { if (el && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } };

function render() {
  const day = today(), moods = of('mood', day), my = moods.find(x => x.mine), joined = joinedList();
  put($('moods'), MOODS.map(([t, d], i) => { const n = moods.filter(x => x.topic === i + 1).length; return `<button data-mood="${i + 1}" aria-pressed="${my?.topic === i + 1}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path d="${i === 4 ? 'M11 18h5M24 18h5' : 'M14 16v1M26 16v1'}"/><path d="${d}"/></svg><b>${t}</b><small>${n ? n + '人' : '　'}</small></button>`; }).join(''));
  $('moodmsg').textContent = my ? `今日は${moods.length}人が押しました。教えてくれて、ありがとうございます。` : '近いものを、ひとつ押すだけ。';
  for (let n = 1; n <= 8; n++) {
    put(document.querySelector(`[data-f="${n}"]`), faces(n));
    document.querySelector(`[data-in="${n}"]`).hidden = !joined.includes(n);
    const f = fresh(n), e = document.querySelector(`[data-new="${n}"]`); e.hidden = !f; e.textContent = `新着 ${f}`;
  }
  put($('chips'), [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="c${n}" data-topic="${n}" aria-pressed="${!mineOnly && topic === n}">${n ? H[n].a.replace(/の$/, '') : 'すべて'}</button>`).join(''));
  put($('feedtitle'), mineOnly ? '自分の<em>投稿</em>' : topic ? `<span>${H[topic].a}</span><span>広場の<em>声</em></span>` : 'みんなの<em>声</em>');
  const q = $('q').value.trim().toLowerCase();
  const a = posts().filter(p => (mineOnly ? p.mine : !topic || p.topic === topic) && (!q || (p.body + p.name + of('reply', p.id).map(r => r.body)).toLowerCase().includes(q)));
  put($('posts'), a.slice(0, shown).map(p => article(p)).join('') || `<p class="none">${q ? 'このことばの投稿は、まだありません。' : mineOnly ? 'まだ投稿はありません。最初のひとことを、待っています。' : 'まだ投稿はありません。'}</p>`);
  $('moreposts').hidden = a.length <= shown;
  put($('events'), EVENTS.map((_, i) => eventBox(i)).join(''));
  welcome(joined);
  $('dockhome').innerHTML = (joined.length ? ic('M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z') + 'わたしの広場' : ic('M12 12C5 9 7 3 12 3s7 6 0 9-7 9 0 9 7-6 0-9Z') + '広場');
  $('dockhome').href = joined.length ? '#top' : '#hirobas';
  if (room) drawRoom();
}

function welcome(joined) {
  const home = joined.length > 0;
  document.body.classList.toggle('back', home);
  $('welcome').hidden = !home; $('cta').href = '#hirobas';
  if (!home) return;
  const nick = store.get('nick'), mineIds = items.filter(x => x.kind === 'post' && x.mine).map(x => x.id);
  const rep = items.filter(x => x.kind === 'reply' && !x.mine && mineIds.includes(x.parent)).slice(0, 3);
  const news = posts().filter(p => !p.mine && joined.includes(p.topic)).slice(0, 3);
  const evs = EVENTS.map((e, i) => [e, i]).filter(([e, i]) => of('join', 'e' + (i + 1)).some(x => x.mine) || e[4].some(n => joined.includes(n))).slice(0, 2);
  const row = (p, l, t) => `<li class="c${p.topic}"><a href="#hiroba-${p.topic}"><small>${l}</small>${esc(t.replace(/#\S+/g, '').trim().slice(0, 46))}${t.length > 46 ? '…' : ''}</a></li>`;
  put($('welcome'), `<div class="wrap"><div class="hi">${MARK}<p>おかえりなさい${nick ? `、<br class="sp"><b>${esc(nick)}</b>さん` : ''}。</p><h1>今日も、<br class="sp"><em>あなたらしい</em>一日を。</h1></div>
<div class="mine${joined.length === 1 ? ' one' : ''}">${joined.map(n => { const f = fresh(n); return `<a class="big c${n}" href="#hiroba-${n}" data-n="${n}"><span class="pic"><img src="${H[n].pic}" alt="" style="object-position:${H[n].pos}"></span>${drawing(n, 'in')}<span class="nm"><small>わたしの広場へ</small><b>${H[n].a}</b><i>広場</i></span><span class="nw">${f ? `<i class="dot"></i>新しい投稿 ${f}件` : '今日も、ゆっくりどうぞ'}</span><i class="go">${RIGHT}</i></a>`; }).join('')}</div>
<div class="news"><section><h2>あなたへの返信</h2><ul>${rep.map(r => row(r, `${esc(r.name)}さんから・${when(r)}`, r.body)).join('') || '<li class="none">返信が届くと、ここに並びます。</li>'}</ul></section>
<section><h2>わたしの広場の声</h2><ul>${news.map(p => row(p, `${esc(p.name)}・${when(p)}`, p.body)).join('') || '<li class="none">新しい声を待っています。</li>'}</ul></section>
<section><h2>これからの集まり</h2><ul>${evs.map(([e, i]) => `<li class="c${e[4][0]}"><a href="#meet"><small>${e[1]}・${e[2]}${of('join', 'e' + (i + 1)).some(x => x.mine) ? '・希望を送りました' : '・企画中'}</small>${e[0]}</a></li>`).join('') || '<li class="none"><a href="#meet">企画中の集まりを見る</a></li>'}</ul></section></div></div>`);
}

// ---- 広場の中
function drawRoom() {
  const n = room, h = H[n], el = $('room'), on = joinedList().includes(n), list = posts().filter(p => p.topic === n), tag = el.dataset.tag || '';
  if (el.dataset.n !== String(n)) {
    el.dataset.n = n; el.className = 'c' + n;
    el.innerHTML = `<div class="rtop"><img id="rpic" src="${h.pic}" alt="" style="object-position:${h.pos}"><div class="melt"></div>${drawing(n, 'in')}<a class="backlink" href="#hirobas">${LEFT}広場の一覧へ</a><div class="wrap"><span class="no">0${n}</span><h1 tabindex="-1"><b>${h.a}</b><i>広場</i></h1><p class="ln">${h.line}</p></div></div>
<div class="wrap rbody"><div class="rside"><p class="d">${h.d}</p><div id="rjoin"></div><h2>話題のきっかけ</h2><div class="tags" id="rtags"></div><div id="rev"></div></div><div class="rmain"><button class="write" data-post><i>${ic('M12 20h9M16.400 3.600a2 2 0 0 1 3 3L7.400 18.600 3.500 20l1.300-3.900z')}</i><span><b>ひとこと、置いていく</b>短くても、うまく書けなくても大丈夫です。</span></button><h2 id="rtitle"></h2><div id="rposts"></div></div></div>
<div class="wrap next"><p>となりの広場</p>${[n % 8 + 1, (n + 1) % 8 + 1].map(m => `<a class="c${m}" href="#hiroba-${m}">${drawing(m, 'in')}<b>${H[m].a}</b>広場${RIGHT}</a>`).join('')}</div>`;
  }
  put($('rjoin'), `${faces(n)}<button class="join" data-join="r${n}" aria-pressed="${on}">${on ? CHECK + '参加中' : 'この広場の仲間になる'}</button>${on ? '<small>もう一度押すと、参加をやめられます。</small>' : ''}`);
  put($('rtags'), h.tags.map(t => `<button data-rtag="${t}" aria-pressed="${tag === t}">#${t}</button>`).join(''));
  const evs = EVENTS.map((e, i) => [e, i]).filter(([e]) => e[4].includes(n));
  put($('rev'), evs.length ? '<h2>この広場の集まり</h2>' + evs.map(([, i]) => eventBox(i)).join('') : '');
  const a = list.filter(p => !tag || p.body.includes('#' + tag)), f = a.filter(p => !p.example && !p.mine && p.stamp > (since[n] || '9')).length;
  put($('rtitle'), tag ? `#${tag}` : `広場の声${f ? `<span class="cnt"><i class="dot"></i>新着 ${f}</span>` : ''}`);
  put($('rposts'), a.map(p => article(p, n)).join('') || `<p class="none">この話題は、まだこれから。最初のひとことを、待っています。</p>`);
}
let homeY = 0;
function show() {
  const m = location.hash.match(/^#hiroba-([1-8])$/), id = location.hash.slice(1), was = room;
  room = m ? +m[1] : 0;
  $('home').hidden = !!room; $('room').hidden = !room; document.body.classList.toggle('inroom', !!room);
  if (room) {
    if (room !== was) { $('room').dataset.tag = ''; since[room] = seen[room] || recent(); seen[room] = new Date().toISOString(); store.set('seen', JSON.stringify(seen)); }
    render(); scrollTo({ top: 0, behavior: 'instant' }); $('room').querySelector('h1').focus({ preventScroll: true });
  } else {
    render();
    if (was && id === 'hirobas') { scrollTo({ top: homeY, behavior: 'instant' }); }
    else if (was && id && $(id)) $(id).scrollIntoView({ behavior: 'instant' });
    else if (was) scrollTo({ top: 0, behavior: 'instant' });
  }
  watch(); dispatchEvent(new Event('scroll'));
}
// カードの写真が、そのまま広場の扉になる
function go(hash, from) {
  const same = location.hash === hash; if (same) return;
  if (!room) homeY = scrollY;
  const pic = from?.querySelector('.pic');
  if (!document.startViewTransition || calm.matches) { location.hash = hash; return; }
  if (pic) pic.style.viewTransitionName = 'door';
  const vt = document.startViewTransition(async () => {
    if (pic) pic.style.viewTransitionName = '';
    const fired = new Promise(r => addEventListener('hashchange', r, { once: true }));
    location.hash = hash; await Promise.race([fired, new Promise(r => setTimeout(r, 120))]); show();
    if ($('rpic') && room && pic) $('rpic').style.viewTransitionName = 'door';
  });
  vt.finished.finally(() => { if ($('rpic')) $('rpic').style.viewTransitionName = ''; });
}
let last = null;
addEventListener('hashchange', () => { if (last !== location.hash) { document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth) i.classList.add('gone'); });
last = location.hash; show(); } });

// ---- ことばを書く
const dlg = $('dlg');
const open = html => { $('dlgbody').innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const MENTAL = /死にたい|しにたい|消えたい|自殺|自死|自傷|死のう|命を絶|生きていたくない|消えてしまいたい|いなくなりたい/, URGENT = /胸[がのは]?.{0,6}(痛|苦し|締め|圧迫)|息[がも]?.{0,3}(できな|苦し)|ろれつ|意識.{0,5}(ない|なく|失|遠|もうろう)|(片側|片方|半身).{0,12}(しびれ|力が入|動か|麻痺|まひ)|(激し|突然|急に).{0,8}頭.{0,3}痛|血を吐|吐血|けいれん/;
const care = t => MENTAL.test(t) ? '<b>ひとりで抱えないでください</b><p>つらいお気持ちの中、書いてくださってありがとうございます。返信を待たずに、今すぐ話せる窓口があります。身の危険を感じるときは119番へ。</p><p><a href="tel:0570064556">0570-064-556</a> こころの健康相談統一ダイヤル</p>' : URGENT.test(t) ? '<b>投稿より先に、医療機関へ</b><p>急を要する症状かもしれません。ためらわず<a href="tel:119">119</a>へ。迷うときは救急安心電話相談窓口<a href="tel:%237119">#7119</a>へお電話ください。</p>' : '';
function writeForm(parent, tag) {
  const p = parent && [...items, ...SAMPLES].find(x => x.id === parent), at = room || topic || joinedList()[0] || 1;
  open(`<h2 id="dlgtitle">${p ? '返信する' : 'ひとこと、話す'}</h2>${p ? `<blockquote>${esc(p.body)}</blockquote>` : ''}<form id="w">
${p ? '' : `<label for="w-topic">どの広場で</label><select id="w-topic">${H.slice(1).map((h, i) => `<option value="${i + 1}" ${at === i + 1 ? 'selected' : ''}>${h.a}広場</option>`).join('')}</select>`}
<label for="w-body">ことば</label><textarea id="w-body" required maxlength="500" rows="5" placeholder="短くても、大丈夫です">${p ? '' : esc(store.get('draft') || (tag ? `#${tag} ` : ''))}</textarea><div class="care" id="w-care" hidden></div>
<label for="w-name">ニックネーム</label><input id="w-name" required maxlength="16" value="${esc(store.get('nick'))}" placeholder="本名でなくてかまいません">
<p class="fine">みんなが読める場所です。本名、連絡先、詳しい病歴は書かないでください。</p><p id="w-err" role="alert"></p><button class="btn">${p ? '返信する' : '広場に置く'}</button></form>`);
  $('w-body').oninput = e => { if (!p) store.set('draft', e.target.value); const c = care(e.target.value); if ($('w-care').innerHTML !== c) $('w-care').innerHTML = c; $('w-care').hidden = !c; };
  $('w').onsubmit = async e => {
    e.preventDefault();
    const name = $('w-name').value.trim(), body = $('w-body').value.trim(), t = p ? p.topic : +$('w-topic').value;
    if (!name || !body) { $('w-err').textContent = 'ニックネームとことばを入力してください。'; return; }
    const err = await act({ kind: p ? 'reply' : 'post', parent: parent || '', name, body, topic: t });
    if (err) { $('w-err').textContent = err; return; }
    store.set('nick', name); if (!p) { store.set('draft', ''); topic = 0; mineOnly = false; $('q').value = ''; $('room').dataset.tag = ''; }
    dlg.close(); render();
    if (!p && !room) $('voices').scrollIntoView();
  };
}
function confirmBox(title, text, label, data) {
  open(`<h2 id="dlgtitle">${title}</h2><p>${text}</p><p id="w-err" role="alert"></p><button class="btn" id="yes">${label}</button>`);
  $('yes').onclick = async () => {
    const e = await act(data);
    if (e) $('w-err').textContent = e;
    else if (data.kind === 'report') $('dlgbody').innerHTML = '<h2 id="dlgtitle">報告を受け付けました</h2><p>運営が内容を確認します。3人から報告された投稿は、自動で隠れます。</p>';
    else dlg.close();
  };
}
function me() {
  const j = joinedList(), my = items.filter(x => x.kind === 'post' && x.mine), sv = posts().filter(p => saved.includes(p.id));
  const li = a => `<ul class="mylist">${a.map(p => `<li class="c${p.topic}"><a href="#hiroba-${p.topic}" data-shut><small>${full(p.topic)}・${when(p)}</small>${esc(p.body.slice(0, 40))}</a></li>`).join('')}</ul>`;
  open(`<h2 id="dlgtitle">わたしのページ</h2><form id="n"><label for="n-name">ニックネーム</label><div class="inl"><input id="n-name" maxlength="16" value="${esc(store.get('nick'))}" placeholder="お呼びする名前"><button class="btn">保存</button></div><p id="n-msg" role="status"></p></form>
<h3>参加している広場</h3>${j.length ? `<div class="tags">${j.map(n => `<a class="c${n}" href="#hiroba-${n}" data-shut>${full(n)}</a>`).join('')}</div>` : '<p>まだありません。気になる広場を、のぞいてみてください。</p>'}
<h3>わたしの投稿</h3>${my.length ? li(my) + '<button class="btn line" data-mine>自分の投稿を一覧で見る</button>' : '<p>まだありません。</p>'}<h3>保存した投稿</h3>${sv.length ? li(sv) : '<p>投稿の「保存」を押すと、ここから読み返せます。</p>'}<div id="mt"></div>`);
  $('n').onsubmit = e => { e.preventDefault(); store.set('nick', $('n-name').value.trim()); $('n-msg').textContent = '保存しました。'; render(); };
  if (owner && back?.trials) back.trials().then(t => { if ($('mt')) $('mt').innerHTML = `<h3>体験の申し込み（運営の方だけに表示）</h3>${t.map(x => `<p class="tr"><b>${esc(x.name)}</b>　${esc(x.contact)}<br>${esc(x.who)}・${esc(x.store)}・${new Date(x.stamp).toLocaleString('ja-JP')}<br>${esc(x.note)}</p>`).join('') || '<p>まだありません。</p>'}`; }).catch(() => {});
}
function petals8(n) {
  if (calm.matches) return;
  const box = document.createElement('div'); box.className = 'fall c' + n;
  box.innerHTML = Array.from({ length: 18 }, (_, i) => `<svg viewBox="0 0 20 26" style="left:${(i * 5.700 + Math.random() * 5).toFixed(1)}%;--s:${(.7 + Math.random() * .8).toFixed(2)};--x:${(Math.random() * 120 - 60).toFixed(0)}px;--r:${(Math.random() * 500 - 250).toFixed(0)}deg;animation-delay:${(Math.random() * .9).toFixed(2)}s"><path d="M10 1C1 8 1 18 10 25C19 18 19 8 10 1Z"/></svg>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 4600);
}
function joined(n) {
  open(`<div class="hello c${n}">${drawing(n, 'in')}<p>${full(n)}</p><h2 id="dlgtitle">ようこそ。<br>今日から、<br><em>あなたも仲間</em>です。</h2><form id="n"><label for="n-name">お呼びする名前（書かなくても大丈夫です）</label><input id="n-name" maxlength="16" value="${esc(store.get('nick'))}" placeholder="ニックネーム"><button class="btn">広場へ</button></form></div>`);
  dlg.append(document.querySelector('.fall') || '');
  $('n').onsubmit = e => { e.preventDefault(); const v = $('n-name').value.trim(); if (v) store.set('nick', v); dlg.close(); render(); };
}
const toggle = (kind, parent) => { const m = of(kind, parent).find(x => x.mine); return act(m ? { kind: 'delete', parent: m.id } : { kind, parent }); };

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.metaKey && !e.ctrlKey) {
    const h = a.getAttribute('href');
    if ('shut' in a.dataset) dlg.close();
    if (/^#hiroba-/.test(h) || (room && h !== '#top')) { e.preventDefault(); go(h, a); }
    else if (h === '#top') { e.preventDefault(); if (room) go('#top'); else scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); }
    return;
  }
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('post' in d) writeForm('', room && $('room').dataset.tag);
  else if ('me' in d) me();
  else if ('mine' in d) { dlg.close(); mineOnly = true; topic = 0; $('q').value = ''; if (room) go('#voices'); else { render(); $('voices').scrollIntoView(); } }
  else if (d.reply) writeForm(d.reply);
  else if (d.heart) toggle('heart', d.heart);
  else if (d.save) { saved = saved.includes(d.save) ? saved.filter(x => x !== d.save) : [d.save, ...saved]; store.set('saved', JSON.stringify(saved)); render(); }
  else if (d.join) { const on = b.getAttribute('aria-pressed') === 'true', n = d.join[0] === 'r' ? +d.join.slice(1) : 0; toggle('join', d.join).then(err => { if (!err && !on && n) { petals8(n); joined(n); } }); }
  else if (d.mood) { const m = of('mood', today()).find(x => x.mine), n = +d.mood; if (m?.topic !== n) (async () => { if (m && await act({ kind: 'delete', parent: m.id })) return; await act({ kind: 'mood', parent: today(), topic: n }); })(); }
  else if (d.topic) { topic = +d.topic; mineOnly = false; shown = 6; render(); }
  else if (d.rtag) { const r = $('room'); r.dataset.tag = r.dataset.tag === d.rtag ? '' : d.rtag; render(); }
  else if (d.tag) { const r = $('room'); if (room && H[room].tags.includes(d.tag)) { r.dataset.tag = d.tag; render(); } else { $('q').value = '#' + d.tag; topic = 0; mineOnly = false; if (room) go('#voices'); else { render(); $('voices').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } } }
  else if (d.del) confirmBox('削除しますか？', '投稿を削除すると、その返信も見えなくなります。', '削除する', { kind: 'delete', parent: d.del });
  else if (d.report) confirmBox('この投稿を報告しますか？', '傷つく表現や個人情報など、困った投稿を運営に知らせます。', '報告する', { kind: 'report', parent: d.report });
});
$('close').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$('q').oninput = () => { shown = 6; mineOnly = false; render(); };
$('moreposts').onclick = () => { shown += 10; render(); };

const big = on => { document.documentElement.classList.toggle('big', on); $('calm').setAttribute('aria-pressed', on); $('calm').textContent = on ? '文字を戻す' : '文字を大きく'; store.set('big', on ? '1' : ''); };
$('calm').onclick = () => big(!document.documentElement.classList.contains('big'));
big(store.get('big') === '1');

const reel = $('reel'), slide = n => reel.scrollBy({ left: n * (reel.firstElementChild.offsetWidth + 20), behavior: calm.matches ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
reel.onkeydown = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { e.preventDefault(); slide(n); } };

$('trialform').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button.btn'), data = Object.fromEntries(new FormData(f));
  b.disabled = true; const err = back ? await back.trial(data) : ''; b.disabled = false;
  $('trialmsg').textContent = err || (back ? '受け付けました。担当者からのご連絡をお待ちください。' : 'お試し表示のため、まだ送信されていません。お急ぎの方は 080-6762-7829 へお電話ください。');
  if (!err && back) f.reset();
};

// ---- 8つ数える: 8の字の道を、ひと回り
const P8 = 'M0 0C60-78 100-104 150-104C200-104 222-56 222 0S200 104 150 104C100 104 60 78 0 0S-100-104-150-104C-200-104-222-56-222 0S-200 104-150 104C-100 104-60 78 0 0Z';
$('track').innerHTML = [0, 1, 2].map(k => `<path class="t${k}" d="${P8}" transform="translate(${k * 3 - 3} ${k * 4 - 4}) rotate(${k - 1})"/>`).join('') + `<path id="done8" pathLength="1" d="${P8}"/><g id="dots8"></g><circle id="run8" r="9" cx="0" cy="0"/><text id="num8" x="0" y="0"></text>`;
const path8 = $('done8'), len8 = path8.getTotalLength(), pt = f => path8.getPointAtLength(len8 * (f % 1));
$('dots8').innerHTML = MOVES.map((_, i) => { const p = pt((i + .5) / 8); return `<circle cx="${p.x}" cy="${p.y}" r="17"/><text x="${p.x}" y="${p.y + 6}">${i + 1}</text>`; }).join('');
let running = false;
$('go').onclick = () => {
  if (running) return; running = true; $('go').disabled = true; let t0 = 0, now = -1; const dots = $('dots8').querySelectorAll('circle'); dots.forEach(d => d.classList.remove('on'));
  const tick = t => {
    t0 ||= t; const f = Math.min(1, (t - t0) / 24000), k = Math.min(7, Math.floor(f * 8)), p = pt(f);
    if (k !== now) { now = k; $('move').textContent = `${k + 1}　${MOVES[k]}`; dots[k].classList.add('on'); }
    $('run8').setAttribute('cx', p.x); $('run8').setAttribute('cy', p.y); path8.style.strokeDashoffset = 1 - f;
    if (f < 1) requestAnimationFrame(tick); else { running = false; $('go').disabled = false; $('go').textContent = 'もう一度、数える'; $('move').textContent = '8つ数えました。おつかれさまでした。'; }
  };
  requestAnimationFrame(tick);
};

// ---- 飾りと、静かな動き
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('gone'); }, true);
document.querySelectorAll('.guil').forEach(s => { s.innerHTML = RINGS; });
$('fuji').innerHTML = FUJI; $('find8').innerHTML = EIGHT; $('foot8').innerHTML = MARK;
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function watch() { document.querySelectorAll('.reveal:not(.in),.card:not(.in),.big8:not(.in),#fuji:not(.in)').forEach(x => io ? io.observe(x) : x.classList.add('in')); }
document.documentElement.classList.add('js');
if (!calm.matches) {
  const pics = document.querySelectorAll('.card .pic img'), shot = document.querySelector('.shot'); let wait = false;
  addEventListener('scroll', () => {
    if (wait || room) return; wait = true;
    requestAnimationFrame(() => { wait = false; const vh = innerHeight; if (scrollY < vh * 1.2) shot.style.translate = `0 ${scrollY * .1}px`; pics.forEach(p => { const r = p.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) p.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) / vh * -18).toFixed(1)}px`; }); });
  }, { passive: true });
}
const dock = () => document.body.classList.toggle('fresh', !room && !document.body.classList.contains('back') && scrollY < innerHeight * .35);
addEventListener('scroll', dock, { passive: true });
document.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth) i.classList.add('gone'); });
last = location.hash; show(); connect(); dock();
}
