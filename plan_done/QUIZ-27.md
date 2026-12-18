# QUIZ-27 XMLHttpRequest・HTTP

状態: 完了（実装PRのCI成功を条件とする）
成果物: `content/questions/27.json`、`tests/fixtures/quiz-27.mjs`、`tests/quiz-27.test.mjs`、`tests/browser/quiz-27.spec.mjs`
対象: 2.6.2, 2.9.1

- 15問（コード6、複数選択5、択一2、短答2）。全選択肢の根拠、短答の別解・正規化、公式範囲と一次仕様を記録。Fetchは補足。
- Nodeで全15問の採点・誤答・構文を検証し、Chromiumでは実HTTP/CORS上のコード6問の出力と正答、全問採点UI、履歴、公開ビルド、360/1280px幅を検証する。
- 手動目視・実機確認は未実施。アップロード・タイムアウト実測はLAB-27の残責務。
