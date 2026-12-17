# QUIZ-15 Window・ダイアログ・タイマー

状態: 完了候補（2026-12-17 JST、PRのCI成功をマージ条件とする）
成果物: `content/questions/15.json`
依存: INFRA-SCHEMA
対象: 2.2.3
内容: 座標、サイズ、scroll、open/close、alert/confirm/prompt、setTimeout/setInterval、解除
問題数: 12

## 実装・検証
- 独自12問（コード4、短答1、単一5、複数2）。全肢根拠・短答正規化・公式範囲と一次仕様を収録。
- Nodeで構文・正誤採点、Chromiumで5コードの実出力・全12問の採点と履歴・公開版・画面幅を検証する。ダイアログとポップアップの問題は仕様照合と既存DAY-15の実ブラウザテストに依拠する。LAB-15は別計画のため実験リンクの完成は後続。手動目視は未実施。
