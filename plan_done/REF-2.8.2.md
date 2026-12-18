# REF-2.8.2 高精度時刻

状態: 完了候補（PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:27 JST
成果物: `content/reference/2.8.2.json`
依存: INFRA-SCHEMA
対象: 2.8.2

## 実装・検証
- 公式明細 2.8.2-clock を4節で網羅。Performance.now()の構文・型・単位・基準・分解能制約・壁時計との差・timeOriginによる比較を記載。
- DAY-32・LAB-32へ連携。旧Level 1と現行仕様を区別。
- Nodeで明細ID、構文、実時計と差0の固定時計、固定時間原点の差を検算。
- Chromiumで実時計、コード原文、相互リンク、360/1280px、公開サブパスを確認する。Worker間の時刻差の例は固定データであってWorkerの実測ではない。速度そのものを合否判定にしない。
- 2026-12-19に公式範囲、W3C Level 3 Working Draft（2026-11-06）、旧Level 1、MDNを照合。
