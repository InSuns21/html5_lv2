# QUIZ-07 オブジェクト・プロトタイプ・this

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/questions/07.json`
依存: INFRA-SCHEMA
対象: 2.1.1, 2.1.2
内容: プロパティ、継承、new、constructor、call/apply/bind、通常関数・アロー関数
問題数: 10以上

完了条件: 独自問題・全肢根拠・短答別解・コード結果検証・出典。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 16問（コード読解12、短答2、概念2）。プロトタイプ、列挙、new、constructor、instanceof、this、call/apply/bind、アロー、classの継承を扱う。選択肢ごとの根拠・短答採点・一次出典・LAB-07へのリンクを記載。
- 初回CI Content validation 49747605934 / Browser shell 49747605939 成功。14コード例の期待結果をNodeとChromiumで照合、概念2問を仕様と照合。誤答・正答の採点、全問結果の進捗保存、360/1280pxの横溢れ、実験リンクを検証。手動目視未実施。
- 完了状態の最終CIで公開読解・採点UIを再検証する。
