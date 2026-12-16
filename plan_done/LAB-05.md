# LAB-05 組み込みオブジェクト・関数

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/labs/05/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.1.1
内容: String、Number、Boolean、Math、Date、RegExp、JSON、URI、parseInt、parseFloat、isNaN、isFinite、Error、eval等
実行方式: worker
実験: 2例目安

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 変換・丸め、RegExp、Date・JSON・Object、URI・旧式関数の4実験と期待ログ25行。入力を変更する手順、実行条件、初期化、仕様出典を収録。
- Node vmとChromium隔離Workerの全ログ照合、gフラグ編集、停止・初期化、レスポンシブ表示を検証。evalはDAY-05の固定コードで検証し、自由編集の隔離制限を維持。
- 初回CI Content validation 49724516401 / Browser shell 49724516519 成功。完了状態で公開用読解UIとDAY-05からの実リンクを再検証。
