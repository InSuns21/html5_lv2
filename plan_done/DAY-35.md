# DAY-35 TLS・Mixed Content・Secure Contexts

状態: 完了
担当: ChatGPT
着手: 2026-12-18 20:49 JST
成果物: `content/days/35.json`
依存: INFRA-SCHEMA
対象: 2.9.2
内容: HTTPS、混在コンテンツ、安全なコンテキスト、API権限、開発環境差

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証
- 公式2.9.2の全2明細、5節・2実コード例、現行TLS仕様・混在コンテンツ・Secure Contexts・権限の区別。
- Nodeで構文とSHA-256/非対応分岐、ChromiumでHTTP/HTTPS/ループバック/非安全な祖先の実判定・混在fetch拒否、表示コード・画面幅・フォーカス・公開表示を確認する。
- ブラウザ内固定応答を利用するためTLSハンドシェイクや実利用者権限の検証ではない。LAB-35は独立計画。
- 完了条件: PRの全CI成功・mainへのマージ。
