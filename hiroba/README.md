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

## 公開時の注意

- `python3 app.py` は確認用です。本番は gunicorn などで `app:create_app()` を**1プロセス**で動かし、HTTPSにします
  (連投制限をメモリで数えているため)。
- 前段にプロキシが1台あるホスティングでは `HIROBA_PROXY=1` を設定します。
- データは `data/hiroba.sqlite3`(`HIROBA_DB` で変更可)。消えない場所に置き、バックアップしてください。
- 別々の参加者3人から報告された投稿は自動で非表示になります(`/admin` で戻せます)。
- `/api` の形は旧サイトに合わせ、話題5「発達と個性」、`mood`、`report`、`/api/trial` を追加しています。
