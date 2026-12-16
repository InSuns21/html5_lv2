# LAB-23 Web Storage

状態: 完了（2026-12-16 JST、実装PRのCI成功を条件とする）
成果物: `content/labs/23/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.5.1
内容: local/session、文字列化、CRUD、storageイベント、オリジン、例外
実行方式: local
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

実装: localモード2実験、専用ループバック固定サーバー、独立2オリジン・同一タブiframe、実StorageEvent全フィールド・CRUD・無変更通知なし・初期化をChromiumで確認。NodeでルートとHost境界を検証。公開ビルドに実行ソースを含めない。容量超過の意図的な大量保存は実施しない。
