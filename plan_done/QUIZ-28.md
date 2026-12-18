# QUIZ-28 WebSocket

状態: 完了（実装PRのCI成功を条件とする）
成果物: `content/questions/28.json`、`tests/fixtures/quiz-28.mjs`、`tests/quiz-28.test.mjs`、`tests/browser/quiz-28.spec.mjs`
対象: 2.6.1

- 14問（コード5、複数選択4、択一3、短答2）。公式の出題種別は知識問題。コード読解は理解を深める独自の補助問題です。全肢の理由、短答別解、公式範囲・一次仕様の出典を記録。
- Nodeで全問の採点・誤答・コード構文、Chromiumでローカルの実WebSocket上のコード5問のログ、全問採点UI、履歴、公開ビルド、360/1280px幅を検証します。
- 手動目視・実機・wss通信の実測は未実施。LAB-28は独立計画として残します。
