# DAY-15 Window・ダイアログ・タイマー

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/days/15.json`
依存: INFRA-SCHEMA
対象: 2.2.3
内容: 座標、サイズ、scroll、open/close、alert/confirm/prompt、setTimeout/setInterval、解除

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証
- 8節、コード8例、2図。2.2.3の担当6明細（通信はDAY-16）。公式範囲・WHATWG・CSSOM View・MDNを照合。
- Nodeで構文・担当明細、Chromiumで表示コード、座標、スクロール、ダイアログ3分岐、ポップアップ、タイマー順序・解除、イベント登録・解除、360/1280px幅・公開版・節遷移を検証する。実機・手動目視は未実施。ブラウザによるポップアップ・モーダル制限を本文で区別。
