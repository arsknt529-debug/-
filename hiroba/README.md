# エイトカの広場(8COUNT COMMUNITY)

静岡県東部の健康コミュニティサイト。8つの広場への参加、投稿・返信・共感、ワンタップの「今日のからだ」、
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

`public/img/` の写真(冒頭と、筋トレ広場を除く各広場)は画像生成でつくったイメージで、実在の人物ではありません。
線画は `public/art.js` に、このサイト用に描いた SVG として入っています。

筋トレ広場とジムの紹介には、実際のジムの写真を使います。お客様の顔が写るため、リポジトリには入れません。`/admin` の「サイトの写真」から、次の名前の JPEG を入れます。

`smile` `group` `talk` `together` `coach` `care` `trainer`(横長 1400px 程度)。
`r-` で始まる名前は予備です。撮影時の位置情報は消してから使ってください。

## 開発

```bash
npm install
echo 'HIROBA_ADMIN_PASSWORD=ローカル用のパスワード' > .dev.vars
npm run dev
npm test
```

色と書体は「健康の相談窓口」と共通で、`public/style.css` の先頭で変えられます。広場ごとの色は `.c1`〜`.c8` です。
別々の参加者3人から報告された投稿は自動で非表示になります(`/admin` で戻せます)。
