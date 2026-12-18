# LAB-26 ArrayBuffer・TypedArray・DataView

状態: 完了（最終CI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 15:56 JST

- 共有ビューとコピー、エンディアン、数値変換、Blobスナップショットの4実験を追加。
- NodeおよびChromiumで固定・編集コードの出力を検証。停止・初期化、360/1280px表示を回帰テスト。
- 隔離WorkerのCSPは変更しない。Blob URLの再取得はDAY-26の通常ページ実験で確認済み。
- 初回CI: Content validation 50244290000 / Browser shell 50244290083 成功。最終CIでは公開読解版と講義リンクも確認する。
