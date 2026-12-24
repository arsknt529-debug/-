# 8COUNT ひろば

静岡県東部の健康コミュニティサイト。ワンタップの「今日のからだ」、話題別の掲示板、
地域の集まりの参加希望、ジムの体験・見学申し込みをまとめています。

## 起動

```bash
pip install -r requirements.txt
HIROBA_ADMIN_PASSWORD=好きなパスワード python3 app.py
```

http://localhost:5001 がサイト、`/admin` が管理画面です(ユーザー名は任意)。
申し込みの確認、投稿の非表示、集まりの希望数の確認ができます。申し込みのメール通知はありません。

テスト: `python3 test_app.py`

## 写真

お客様の顔が写るため、`public/photos/` はリポジトリに含めていません。公開時に次の名前で置いてください。

`smile` `group` `talk` `together` `coach` `care` `trainer`(横長 1400px 程度)、
`r-roller` `r-ball` `r-balls` `r-shelf` `r-plant`(部屋の写真)。拡張子はすべて `.jpg`。
撮影時の位置情報(EXIF)は消してから使ってください。

## 公開(Render)

リポジトリ直下の `render.yaml` に設定があります。有料プランと1GBのディスクを使います。
管理画面のパスワードは自動で作られ、Render の Environment にある `HIROBA_ADMIN_PASSWORD` で確認できます。
公開後、`/admin` の「サイトの写真」から写真を入れます(GitHubには入れません)。

- 必ず**1プロセス**で動かします(連投制限をメモリで数えているため)。
- `HIROBA_IP_HEADER` には、前段が必ず上書きするヘッダーだけを指定します。
- データは `HIROBA_DB`、写真は `HIROBA_PHOTOS` の場所に保存されます。
- 別々の参加者3人から報告された投稿は自動で非表示になります(`/admin` で戻せます)。
- コードの更新は自動では反映されません。Render の Manual Deploy から反映します。
