# INFRA-SCHEMA スキーマ・ビルド・検証

状態: 実装・検証完了（2026-12-16 JST）
成果物: `scripts/validate.mjs`
依存: なし
対象: 横断/総合

完了条件: 成果物とテスト、依存・受入要件の照合。AGENTS.mdとplan/README.mdに従う。

CHEATの安定ID・明細・出典・実験リンク、文脈と答えの分離を検証。カード用スキーマなし。

## 成果
- scripts/schema.mjs / validate.mjs: 教材・計画の検証
- scripts/build-index.mjs: 検証済み教材のみの内部索引
- docs/content-schema.md: 後続実装用契約
- tests/schema.test.mjs: 正常・異常系の回帰テスト
- CI: Content validation（初回実装 run 49668312324 成功、最終差分は実装PRのCIで確認）
- 公開、全本文の意味論・正答・実ブラウザ検証は後続計画の責務。
