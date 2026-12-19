# REF-2.2.1 イベント

状態: 完了候補（CI成功後マージ）
担当: ChatGPT
着手: 2026-12-20 05:12 JST
成果物: content/reference/2.2.1.json
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.2.1

## 実装・検証
- 公式9明細、67辞書項目、61最小例。公式試験範囲、DOM、HTML、UI Events、Touch Events、Screen Orientation、HTML5 2010草案、MDNを2026-12-20照合。
- Nodeで明細と用語、契約・最小例の構文を検証。Chromiumで全最小例の実ログ、検索・アンカー・明暗・レスポンシブ・公開サブパスを検証する。CI結果は実装PR参照。
- 合成イベントの配送と実際のユーザー操作を区別。実機回転、旧仕様の発火、実際のポインター・タッチ操作は今回の最小例の検証対象ではない。実機・本番の手動確認は未実施。
