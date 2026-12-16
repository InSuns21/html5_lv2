# LAB-09 Promise・非同期処理

状態: 完了候補（PRのCI成功をマージ条件とする）（2026-12-16 JST）
成果物: `content/labs/09/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.1.2, 2.2.3
内容: Promise状態、then/catch/finally、タスク・マイクロタスク、タイマー
実行方式: worker
実験: 4例（Promiseの解決、then/catch/finally、イベントループ、タイマー解除）

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

検証: Node固定ソースの期待ログ比較、Chromium実Worker全行一致・変更実験・停止・初期化、公開版の読解表示、講義リンク。
