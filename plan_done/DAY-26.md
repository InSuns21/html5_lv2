# DAY-26 ArrayBuffer・TypedArray・DataView

状態: 完了
成果物: `content/days/26.json`、`tests/fixtures/day-26.mjs`、`tests/day-26.test.mjs`、`tests/browser/day-26.spec.mjs`
対象: 2.5.4

- 5節・6コード例。ビューの共有・コピー、バイト長、型変換、エンディアン、Blob URLの寿命を扱う。
- 公式の範囲詳細3項目、ECMA-262とFile APIの一次仕様を確認。
- Nodeで構文・範囲対応・5例の結果を検証。Chromiumで全6例を表示コードから実行し、期待値・360/1280px幅・見出し遷移・公開ビルドを検証する。
- マージ条件: Content validation / Browser shell 成功。人間による実画面目視・実機確認は未実施。
