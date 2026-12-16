# QUIZ-05 組み込みオブジェクト・関数

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/questions/05.json`
依存: INFRA-SCHEMA
対象: 2.1.1
内容: String、Number、Boolean、Math、Date、RegExp、JSON、URI、parseInt、parseFloat、isNaN、isFinite、Error、eval等
問題数: 10以上

完了条件: 独自問題・全肢根拠・短答別解・コード結果検証・出典。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 独自17問（コード択一14、複数選択2、短答1）。全肢根拠、短答正規化、仕様出典、実験リンクを収録。evalは固定読解とし隔離制限を維持。
- Node.jsとChromiumで正答、採点、解説、履歴保存、レスポンシブ表示を照合。
- 初回CI Content validation 49725215064 / Browser shell 49725215054 成功。完了状態で実データの最終CIを実施。
