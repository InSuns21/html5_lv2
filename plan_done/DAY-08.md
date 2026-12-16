# DAY-08 ES2015以降の構文・クラス

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/days/08.json`
依存: INFRA-SCHEMA
対象: 2.1.2
内容: テンプレート、rest/spread、class、extends、super、let/const、アロー、分割代入・moduleは補足

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 公式2.1.2の5明細を11節・9コード例で扱う。Promise/async/awaitはDAY-09/10。分割代入・moduleを補足として区別。
- 公式Ver.2.5およびECMA-262 (2025) Expressions / Statements / Functions and Classes / Scripts and Modulesを照合。全例の結果と条件変更を通読・検算。
- 初回CI Content validation 49754642766 / Browser shell 49754642867 成功。NodeとChromiumで全9例、表示ソース一致、節リンク、360/1280pxで横溢れなしを検証。手動目視未実施。moduleは構文表であり実行例ではない。
- 完了状態の最終CIで公開用ページを再検証する。
