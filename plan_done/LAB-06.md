# LAB-06 関数・スコープ・クロージャ

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/labs/06/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.1.1, 2.1.2
内容: 宣言・式、巻き上げ、TDZ、レキシカルスコープ、strict/sloppy、with、GC
実行方式: worker/classic
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- hoisting / closures / legacy の3実験を実装。固定ログ17行と条件変更の結果を Node・実Chromiumの隔離classic Workerで検証。
- 初回CI Content validation 49744314984 / Browser shell 49744314919 成功。withのstrict構文エラー、停止・初期化、編集後の束縛、360/1280pxの横溢れを確認。GCの発生時刻は測定しない。動的コード評価は使用せず、既存の隔離・公開制限を維持。手動目視は未実施。
- 完了状態の最終CIで公開読解版とDAY-06からのリンクを検証する。
