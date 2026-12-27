# 健康の相談窓口

公式LINEのリッチメニューから開く、スマートフォン向けの相談ページです。
トップは「タイトル → 悩みを選ぶ（8項目 → 細かい選択肢）→ トレーナーに相談」の3部構成です。
選んだ悩みを引き継いで、トレーナー選択と15分無料カウンセリングの申し込みへ進みます。
申し込みは `info@xcountfit.com` 宛てのメールで届きます（お客様がメールの送信ボタンを押します）。公式LINEのIDを入れると、LINEのトークで届く形に切り替わります。

```bash
npm install
npm run dev            # 手元で表示
npm run build          # 公開用。dist/index.html の1ファイルにまとまります
npm run build:artifact # Claude Artifact用（圧縮なし）
npm run check          # 選択肢の抜け・重複
npm run e2e            # 全画面の動作確認（build のあとに実行。Playwrightが必要）
```

## 差し替える場所

| 内容 | ファイル |
|---|---|
| 色・店舗情報・写真、予約の接続先、公式LINEのID、プライバシーポリシー | `src/data/settings.js` |
| 店舗（予約の選択肢・番地） | `src/data/stores.js` |
| トレーナー | `src/data/trainers.js` |
| 悩みの8項目と細かい選択肢 | `src/data/categories.js` |

- 公式LINE：`contactSettings.lineOfficialId` にIDを入れると、無料相談の申し込みが公式LINEのトークに届きます。お客様が送信ボタンを押し、担当者がそのトークで返信します。
  LINE Official Account Manager で「チャット」をオンにし、応答メッセージ（一律応答）に `bookingSettings.replyMessage` と同じ文を設定すると、申し込み直後に自動で返信されます。
- 予約システムを使う場合：`bookingSettings.mode` を `'url'`（外部ページへ移動）か `'api'`（自社サーバーへ送信）に変えます。`'api'` では空き時間の取得を `src/services/booking.js` の `getSlots` につなぎます。
- 予約できる日時：`bookingSettings` の `slots`、`closedWeekdays`、`closedDates`。今は毎日7:00〜23:00の1時間ごとです。臨時のお休みは `closedDates` に入れます。
- 計測：`analyticsSettings.sink` に関数を入れるまで、外部には送信しません。入れた場合も渡るのはイベント名と日時だけです。
- 以前の回答53件は `archive/` に残しています（監修前・アプリには含まれません）。

## オンライン相談の Google Meet リンクを自動で送る

`google/meet-reply.gs` を、申し込みメールが届くGoogleアカウント（Gmail）に設置します。メールが届くと5分ほどで、Meet付きの予定を作り、リンクをお客様へ返信します。設置するまでは、担当者がリンクを作って返信します。

1. `script.google.com` を開き、「新しいプロジェクト」を作る
2. 最初から入っている文字を消し、`google/meet-reply.gs` の中身を全部貼り付けて保存する
3. 左の「サービス」の＋から「Google Calendar API」を選んで追加する（名前は `Calendar` のまま）
4. 上の関数の欄で `setup` を選び、「実行」を押して、アクセスを許可する
5. ページからオンラインの申し込みを1件送り、リンクが返ってくるかを確かめる

次のときは自動で送らず、担当者に「要対応」のメールが届きます：同じ時間に別の予定がある／入力されたアドレスと送信元が違う／受付時間の外／1日20件を超えた／途中で失敗した。
止めるときは `stop` を実行します。動きの確認は `npm run check:meet` です。
