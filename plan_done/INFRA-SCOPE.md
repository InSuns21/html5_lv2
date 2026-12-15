# INFRA-SCOPE 公式範囲の詳細台帳

状態: 実装・検証完了（2026-12-16 JST）
成果物: `plan/scope-detail.json`
依存: なし
対象: 横断/総合

完了条件: 成果物とテスト、依存・受入要件の照合。AGENTS.mdとplan/README.mdに従う。

## 成果
- 公式9分野・28小項目（重要度合計136）を115明細に整理。技術用語参照510件（重複を含む）。
- 出題種別、習得目標、予定教材ID、旧API・公式表記の注意を記録。
- scripts/scope-detail.mjs と tests/scope-detail.test.mjs で全小項目、対応関係を検証。
- 初回CI run 49668919296 成功。最終差分は実装PRのCIで検証。
- 教材本文の網羅性、各仕様の実測・正答は未検証。AUDIT-CORPUS等で確認する。
