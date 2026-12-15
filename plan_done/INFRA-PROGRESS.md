# INFRA-PROGRESS 進捗・チートシート復習履歴

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `src/progress/`
依存: INFRA-SHELL
対象: 横断/総合

完了条件: 成果物とテスト、依存・受入要件の照合。AGENTS.mdとplan/README.mdに従う。

穴埋めの安定IDごとの自己評価と弱点復習を扱う。カード用データ・画面なし。

## 成果と検証
- version 1の安定ID別ローカル履歴、講義完了/取消、問題正誤、問題集・模試の得点、穴埋めの自己評価と直近30回の履歴・累計回数。ホームに次の講義と弱点リンクを表示。
- JSONの明示的なエクスポート・置換インポート・削除。形式・容量検証、異常な保存データの上書き防止、保存不能時の明示的なセッション内保持。カード機能なし。
- `tests/progress.test.mjs` と `tests/browser/progress.spec.mjs` を追加。Node回帰・索引・教材検証・Chromiumをマージ前に確認する。問題・模試の操作UI、穴埋めの一括操作・印刷設定はINFRA-PRACTICE、全体の目視・アクセシビリティはAUDIT-RELEASE。
