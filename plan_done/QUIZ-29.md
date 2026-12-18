# QUIZ-29 Server-Sent Events・通信比較

状態: 完了（実装PRのCI成功を条件とする）
成果物: `content/questions/29.json`、`tests/fixtures/quiz-29.mjs`、`tests/quiz-29.test.mjs`、`tests/browser/quiz-29.spec.mjs`
対象: 2.6.3、2.6.1、2.6.2

- 14問（コード4、複数選択4、択一4、短答2）。公式の出題範囲に対応する独自問題。全肢の理由、短答別解、一次仕様の出典を記録。
- Nodeで全問採点・誤答・構文、Chromiumで実SSEのコード4問、全問採点、履歴、公開ビルド、360/1280px幅を検証します。
- 手動目視・実機・資格情報付きクロスオリジン通信の実測は未実施。LAB-29は独立計画として残します。
