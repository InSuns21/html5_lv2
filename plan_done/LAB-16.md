# LAB-16 ウィンドウ間通信

状態: 完了候補（2026-12-17 JST、PRのCI成功をマージ条件とする）
成果物: `content/labs/16/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.2.3, 2.9.1
実行方式: local

## 実装・検証
- 専用2オリジンでiframe、ポップアップの2例。固定ルート・CSP・Host制限、origin/source/data不一致、targetOrigin不一致、実応答、初期化、公開版の実行禁止を検証する。
- ポップアップ拒否時の分岐は明記。ブラウザ設定別の拒否実測・手動目視・実機は未実施。教材サンドボックスの権限変更なし。
