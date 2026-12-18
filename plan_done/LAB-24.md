# LAB-24 IndexedDB

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 14:44:36 JST
成果物: content/labs/24/、Node・Chromium回帰テスト
対象: 2.5.2

- 専用ループバック（4184）で2実験・4条件を実行。要求成功とコミット、重複キーの既定中断とpreventDefault、versionchangeとblocked、低い版の失敗を比較する。
- ランダム名のDBをfinallyで削除し、他DBは変更しない。公開ビルドはlocalモードの実行ソースを含めない。
- Node固定ルート・Host境界・構文、Chromium実DBのログ、状態、初期化、他DBの保持、公開表示を検証する。容量超過や電源断は対象外。手動目視・実機確認は未実施。
