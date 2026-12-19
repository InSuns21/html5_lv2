# REF-2.1.2 ES2015以降

状態: 完了候補（CI成功後マージ）
担当: ChatGPT
着手: 2026-12-20 05:29 JST
成果物: content/reference/2.1.2.json
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.1.2

## 実装・検証
- 公式6明細、38辞書項目、38最小例。公式出題範囲、ECMA-262、HTML Event loopsを2026-12-20照合。ES2015とES2017以降の追加機能を区別。
- Node VMとChromiumで全最小例の値・例外・非同期ログ順序、検索・アンカー・明暗・画面幅・公開サブパスを検証する。実際のCI結果は実装PR参照。
- 例は独立したclassic script相当。タイマーの経過時間、外部I/Oの完了順、他ブラウザ、本番手動目視は検証対象外。
