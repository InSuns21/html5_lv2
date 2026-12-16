# QUIZ-08 ES2015以降の構文・クラス

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/questions/08.json`
依存: INFRA-SCHEMA
対象: 2.1.2
内容: テンプレート、rest/spread、class、extends、super、let/const、アロー、分割代入・moduleは補足
問題数: 10以上

完了条件: 独自問題・全肢根拠・短答別解・コード結果検証・出典。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 独自16問（コード読解12、短答2、概念2）。公式2.1.2の5明細を対象とし、分割代入・ES Modulesは補足として区別。全肢の理由、短答採点、出典、対応実験を記録。
- 初回CI Content validation 49756396989 / Browser shell 49756396909 成功。14コード例の結果をNodeとChromiumで照合、概念2問の根拠をECMA-262と照合。全問採点、誤答、履歴保存、360/1280px横溢れなし、実験リンクを検証。手動目視未実施。
- 完了状態の最終CIで公開用採点UIを再検証する。
