# INFRA-PAGES CI・Pages許可リスト公開

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `scripts/build.mjs`
依存: INFRA-SCHEMA, INFRA-SHELL, INFRA-PLAYGROUND, INFRA-PRACTICE, AUDIT-SECURITY
対象: 横断/総合

完了条件: 成果物とテスト、依存・受入要件の照合。AGENTS.mdとplan/README.mdに従う。

成果物: `scripts/build.mjs`、公開専用rendererの配置、固定ファイル許可リスト・検証済み本文抽出・サブパス実測、CIとPagesデプロイworkflow、`docs/pages.md`。Pages設定は現状無効で管理者の初回有効化を要するため、実サイトの公開成功は未確認。基盤実装完了とライブ公開を区別し、公開成功・実URL確認はAUDIT-RELEASEの必須責務とする。
