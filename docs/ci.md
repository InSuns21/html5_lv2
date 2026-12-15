# CIの高速化と検証範囲

2026-12-16: ユーザー指示により必須ブラウザはChromiumのみ。Node回帰・教材検証は全PRとmain更新で維持する。

- PR全体の差分（merge base → head）、main更新の差分（before → after）を検査する。計画管理Markdownだけの変更は同じブラウザジョブ内で重い工程をスキップし、チェック名 browser (chromium) を維持する。教材のplan_done変更は表示可能性に影響するため、必ずブラウザ実行。未知の差分・判定失敗もブラウザ実行。
- Ubuntu 24.04とNode 22に固定。npmのダウンロードキャッシュはpackage.jsonをキーにする。現時点でロックファイルがないためnpm ciは使用しない。node_modulesはキャッシュしない。依存追加時は再インストールする。
- Chromiumのheadless shellだけを取得。ブラウザバイナリ自体のキャッシュはPlaywright公式の非推奨に従い導入しない。旧PRの実測と新CIを混同しない。
- 同一PRの古い実行を取消。mainはコミットSHA単位で独立。CI待機中の調査・設計は可能だが、次のclaimは現計画マージ後。
- WebKit/Firefoxの挙動差は仕様と互換性情報を記載し、未実測を実測済みと記録しない。

参考: https://playwright.dev/docs/ci 、https://playwright.dev/docs/browsers 、https://github.com/actions/setup-node 、https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
