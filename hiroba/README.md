# 8COUNT ひろば

静岡県東部の健康コミュニティサイト。ワンタップの「今日のからだ」、話題別の掲示板、
地域の集まりの参加希望、ジムの体験・見学申し込みをまとめています。
Cloudflare Workers の無料プランで動きます(D1 に投稿と申し込み、KV に写真を保存)。

## 公開

Cloudflare の Workers & Pages で GitHub リポジトリを取り込み、次のように設定します。

- Project name: `eightcount-hiroba`(`wrangler.jsonc` の `name` と同じにする)
- Root directory: `hiroba`
- Build command: なし / Deploy command: `npx wrangler deploy`

データベースと写真の保存場所は初回に自動で作られます。公開後、Settings の Variables and Secrets に
`HIROBA_ADMIN_PASSWORD`(10文字以上、種類は Secret)を追加すると、`/admin` が使えます(ユーザー名は任意)。
申し込みの確認、投稿の非表示、写真の登録ができます。申し込みのメール通知はありません。

無料枠(1日10万リクエストなど)を超えると、課金ではなく、枠が戻る日本時間の朝9時までエラーになります。

## 写真とイラスト

トップの絵は `public/hero.svg`(パソコン)と `public/hero-sp.svg`(スマホ)で、このサイト用に描いたものです。

お客様の顔が写るため、リポジトリには入れません。`/admin` の「サイトの写真」から、次の名前の JPEG を入れます。

`smile` `group` `talk` `together` `coach` `care` `trainer`(横長 1400px 程度)、
`r-roller` `r-ball` `r-balls` `r-shelf` `r-plant`(部屋の写真)。撮影時の位置情報は消してから使ってください。

## 開発

```bash
npm install
echo 'HIROBA_ADMIN_PASSWORD=ローカル用のパスワード' > .dev.vars
npm run dev
npm test
```

色はロゴの4色(青 `#306cb2`・緑 `#43964e`・ピンク `#c74d88`・黒 `#211916`)が基準で、`public/style.css` の先頭で変えられます。書体は Shippori Mincho です。
別々の参加者3人から報告された投稿は自動で非表示になります(`/admin` で戻せます)。
