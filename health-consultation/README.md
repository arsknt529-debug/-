# 健康の相談窓口

公式LINEのリッチメニューから開く、スマートフォン向けの相談ページです。
悩みを2回選ぶとアドバイスが読め、トレーナーを選んで15分無料カウンセリングの予約へ進みます。
**予約と質問の送信は、現在すべてデモです。**

```bash
npm install
npm run dev            # 手元で表示
npm run build          # 公開用。dist/index.html の1ファイルにまとまります
npm run build:artifact # Claude Artifact用（圧縮なし）
npm run check          # 回答データの抜け・重複・文字数
npm run e2e            # 全画面の動作確認（build のあとに実行。Playwrightが必要）
npm run review-sheet   # 監修用の「回答監修シート.md」を作り直す
```

## 差し替える場所

| 内容 | ファイル |
|---|---|
| 色・店舗情報・写真、予約の接続先、公式LINEのID、プライバシーポリシー | `src/data/settings.js` |
| 店舗（予約の選択肢・番地） | `src/data/stores.js` |
| トレーナー | `src/data/trainers.js` |
| カテゴリー、悩み、よくある質問 | `src/data/categories.js` `questions.js` `faq.js` |
| 回答 | `src/data/answers.js` |
| 監修の記録 | `src/data/reviews.js` |

- 公式LINE：`contactSettings.lineOfficialId` にIDを入れると、無料相談の申し込みと質問が公式LINEのトークに届きます。お客様が送信ボタンを押し、担当者がそのトークで返信します。
  LINE Official Account Manager で「チャット」をオンにし、応答メッセージ（一律応答）に `bookingSettings.replyMessage` と同じ文を設定すると、申し込み直後に自動で返信されます。
- 予約システムを使う場合：`bookingSettings.mode` を `'url'`（外部ページへ移動）か `'api'`（自社サーバーへ送信）に変えます。`'api'` では空き時間の取得を `src/services/booking.js` の `getSlots` につなぎます。
- 予約できる日時：`bookingSettings` の `slots`、`closedWeekdays`、`closedDates`。今の時間は見本なので、公開前に必ず直してください。
- 計測：`analyticsSettings.sink` に関数を入れるまで、外部には送信しません。入れた場合も渡るのはイベント名と日時だけです。
- 監修前の回答には「確認用原稿」と表示されます。`reviews.js` に記録すると消えます。
