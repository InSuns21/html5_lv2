# INFRA-FIXTURES ローカル2オリジン通信実験

状態: 実装・検証完了（2026-12-16 JST）
成果物: `fixtures/`
依存: INFRA-SCHEMA
対象: 横断/総合

## 成果
- ループバック2ポートに限定した固定HTTP/JSON、CORS許可・拒否、OPTIONS、状態コード・ヘッダー、WebSocket echo、有限SSE、postMessageの実験ページを実装。
- Host/Originの照合、固定ルート、接続数・時間・ペイロード制限、終了処理を実装。公開Pagesや通常プレビューとは分離。
- Node回帰およびChromium/WebKitで実通信を検証。初回実装CI: Content validation 49675653105、Browser shell 49675653109 とも成功。最終差分は実装PRのCIで確認。
- TLS/Mixed Content、Service Worker専用環境、個別LAB教材、公開安全監査は後続計画の責務。
