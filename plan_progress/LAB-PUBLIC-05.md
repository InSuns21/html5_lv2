# LAB-PUBLIC-05 既存全34ラボの公開実行対応への移行

状態: 進行中
担当: ChatGPT（2026-12-20）
成果物: `audit/labs-public-migration.md`
依存: plan/tasks.json参照
対象: 公開実験基盤・既存教材横断

LAB-02〜LAB-35 の全34ラボ・全 example を例単位で棚卸しします。既存完了記録・教材ID・example ID・実ソースと期待値の根拠を保持し、公開候補向けに必要な metadata、ソース、手順、説明、テストを改訂します。

- 全例の旧mode、移行mode、実行コンテキスト、前提、実ソース、期待値、実ログ/DOM/描画、条件変更、停止・初期化、根拠、テストID、残余リスク、公開可否と理由を台帳へ記録。純粋 JS は Worker、DOM は隔離 iframe を基本。安全かつ技術的に実行できる例を読解専用のまま放置しない。
- Storage/IndexedDB/History/Window間、通信/WebSocket/SSE/CORS/TLS、Geolocation/DeviceOrientation、Service Worker、旧 API は前提を個別に確認。公開静的ホスティングの限界・権限・別origin/専用scope を守り、必要な例は localhost/専用環境・実機・歴史説明を維持。架空ログを実行結果としない。
- 全例を対応環境で検証し、公開候補では承認対象の実行、編集/固定/非対応のUI、期待値と実結果、既存リンクを回帰確認。実行不可や未確認は理由と代替手順を明記。件数・差分・未解決項目を集計し、未分類ゼロを完了条件とする。

AGENTS.md と plan/README.md に従い、claim PR、実装・検証・CI・必要なレビュー、マージを経て完了記録を残してください。
