# DAY-27 XMLHttpRequest・HTTP

状態: 完了
成果物: `content/days/27.json`、`tests/fixtures/day-27.mjs`、`tests/day-27.test.mjs`、`tests/browser/day-27.spec.mjs`
対象: 2.6.2, 2.9.1

- 5節、6コード例。公式XHR詳細6明細とWHATWG XHR/Fetch、RFC 9111を照合。CORSはDAY-34への導入。
- Nodeで構文・範囲対応を検証し、Chromiumで既存の実HTTP通信fixtureを用いて表示コード6例、期待値、360/1280px幅、見出し遷移、公開ビルドを検証する。
- マージ条件: Content validation / Browser shell 成功。人間の目視・実機確認は未実施。タイムアウト・送信進捗の実測はLAB-27以降で追加検証する。
