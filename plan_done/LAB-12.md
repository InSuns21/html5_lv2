# LAB-12 Selectors API・フォーム

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/labs/12/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.2.4, 2.2.2
内容: querySelector、querySelectorAll、静的/ライブコレクション、フォーム検証・送信
実行方式: iframe
実験: 3例（検索起点、静的とライブ、フォーム制約と模擬送信）

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証
- 固定iframe内の実際のセレクター、DOM変更、入力・制約検証を実操作。送信はsandbox制約を維持し、合成SubmitEventのみ。実requestSubmitの挙動はDAY-12の独立コード実行で検証済み。
- Chromiumで全ログ、DOM、入力、初期化、公開版読解表示を検証する。Nodeは構文・ソース契約。手動目視は未実施。CI成功後に完了扱い。
