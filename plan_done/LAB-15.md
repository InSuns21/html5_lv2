# LAB-15 Window・ダイアログ・タイマー

状態: 完了候補（2026-12-17 JST、PRのCI成功をマージ条件とする）
成果物: `content/labs/15/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND, INFRA-FIXTURES
対象: 2.2.3

## 実装・検証
- 3例（隔離iframe: 実スクロールとタイマー、専用localhost: 実ダイアログとスクリプトで開く子ウィンドウ）。公開・教材iframeの権限は変更せず、localhostの固定ルートのみを提供。
- Nodeでソース・構文・固定ルート・CSP・Host、Chromiumで実ログ・イベント・解除・初期化・ダイアログ戻り値・子ウィンドウの開閉・公開版ソース境界と問題リンクを検証する。画面の配置やポップアップ拒否の全条件は実測対象外。手動目視は未実施。
