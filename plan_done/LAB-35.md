# LAB-35 TLS・Mixed Content・Secure Contexts

状態: 完了
担当: ChatGPT
着手: 2026-12-19 03:59 JST
成果物: `content/labs/35/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.9.2
内容: HTTPS、混在コンテンツ、安全なコンテキスト、API権限、開発環境差
実行方式: local
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

完了記録: PR #237。初回CI Content validation #50367043110（788件）、Browser shell #50367042925（228 passed (1.8m)）成功。実TLSはNodeで検証し、Chromiumの.test固定ルートは実TLSの代替ではない。公開境界は完了移動後のCIで確認。
