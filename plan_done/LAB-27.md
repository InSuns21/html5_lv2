# LAB-27 XMLHttpRequest・HTTP

状態: 完了（最終CI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 16:03 JST

- 専用2オリジンの固定UIでHTTP結果・通信終了条件、送受信進捗・CORSの2実験を実装。
- 実XHR/Fetch、JSON/ArrayBuffer、404、timeout、abort、4096バイト送信、CORS許可/拒否、初期化をChromiumで実測。
- Nodeで固定ルート・Host/Origin境界・サイズ制限・CSP・構文を検証。既存の隔離基盤は変更しない。
- 初回CI: Content validation 50245379020 / Browser shell 50245379083 成功。最終CIで公開読解境界と講義リンクを追加確認する。
