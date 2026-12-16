# LAB-08 ES2015以降の構文・クラス

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/labs/08/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.1.2
内容: テンプレート、rest/spread、class、extends、super、let/const、アロー、分割代入・moduleは補足
実行方式: worker/classic
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- bindings / spread / arrow / classes の4実験。公式2.1.2の5明細を扱い、分割代入は補足、ES Modulesはclassic Workerと異なるためDAY-08の構文解説で扱う。
- 初回CI Content validation 49755496747 / Browser shell 49755496790 成功。固定ログ13行と4つの編集条件のログをNode・Chromiumで照合。停止・初期化、360/1280pxの横溢れを確認。手動目視未実施。
- 既存の隔離・公開制限を維持。完了状態の最終CIで公開読解版とDAY-08からのリンクを検証する。
