# LAB-33 オフライン・キャッシュ

状態: 完了
担当: ChatGPT
着手: 2026-12-19 03:48 JST
成果物: `content/labs/33/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.8.3
内容: ApplicationCacheの状態・イベント・更新、navigator.onLine、現代Service Worker/Cache APIは補足
実行方式: legacy/local
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

完了記録: PR #235。初回CI Content validation #50365162932（786件）、Browser shell #50365162896（225件）成功。旧AppCacheは固定読解モデルのみ、現行APIは実ブラウザ検証。完了移動後のCIで公開境界を確認。
