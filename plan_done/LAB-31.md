# LAB-31 Web Workers

状態: 完了
着手: 2026-12-18 21:26 JST（ChatGPT）
成果物: `content/labs/31/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.8.1
内容: メインスレッド、Worker、メッセージ、終了、DOM不可、構造化複製
実行方式: local
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証
- 専用ループバック固定サーバー、2実験、実Workerのメッセージ、終了、例外、複製・転送・DataCloneError。外部通信禁止、任意コードなし。
- Node 751/751（run 50295476670）、Chromium 217/217（run 50295476727）。完了移動後も公開境界と全回帰をCIで確認する。
- PR #225。