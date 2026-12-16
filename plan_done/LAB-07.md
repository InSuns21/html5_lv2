# LAB-07 オブジェクト・プロトタイプ・this

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/labs/07/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.1.1, 2.1.2
内容: プロパティ、継承、new、constructor、call/apply/bind、通常関数・アロー関数
実行方式: worker/classic
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- prototype / constructor / receiver の3実験。固定ログ12行、編集条件3つと全期待ログをNode・Chromiumの隔離classic Workerで照合。
- 初回CIで編集後のconstructor期待ログの閉じ引用符1文字の欠落を検出して修正。修正後 Content validation 49746864879 / Browser shell 49746864816 成功。停止・初期化、360/1280pxの横溢れを確認。既存の隔離・公開制限を維持。手動目視未実施。
- 完了状態の最終CIで公開読解版とDAY-07からのリンクを検証する。
