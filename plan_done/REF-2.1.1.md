# REF-2.1.1 JavaScript文法

状態: 完了候補（CI成功後マージ）
担当: ChatGPT
着手: 2026-12-20 05:36 JST
成果物: content/reference/2.1.1.json
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.1.1

## 実装・検証
- 公式12明細、99辞書項目、98最小例。ECMA-262を主根拠とし、旧with/escape/unescapeと現代機能を区別する。
- Node VM・Chromiumで各例を独立実行しログ・例外を照合する。検索・アンカー・明暗・360/1280px・公開サブパスを検証する。CI結果は実装PR参照。
- GCの回収時刻は実測対象外。文字列コード生成は固定ソースのテスト環境のみで実行し、公開教材のCSPや実行許可を変更しない。他ブラウザ・本番手動目視は対象外。
