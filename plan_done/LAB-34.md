# LAB-34 同一オリジン・CORS

状態: 完了
担当: ChatGPT
着手: 2026-12-18 20:41 JST
成果物: `content/labs/34/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.9.1
内容: scheme/host/port、要求/応答、preflight、credentials、ヘッダー、失敗
実行方式: local
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証
- ループバック2オリジンの専用サーバー、固定UI、README、実通信・公開境界テストを追加。
- 初回CI成功: Content validation 50288323388 / Browser shell 50288323393。
- OPTIONS/GET順序、事前確認拒否、ヘッダー公開、credentialsの比較を実通信で確認。実Cookieは使用しない。
- 204応答のContent-Length省略と公開境界を最終CIで確認する。
- PR #215（最終CI成功をマージ条件とする）。
