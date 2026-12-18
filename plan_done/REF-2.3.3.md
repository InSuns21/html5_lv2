# REF-2.3.3 フレーム制御

状態: 完了候補（PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:36 JST
成果物: `content/reference/2.3.3.json`
依存: INFRA-SCHEMA
対象: 2.3.3

## 実装・検証
- 公式2明細を4節で網羅。rAF/setInterval、リフレッシュレート、FrameRequestCallback、予約ID、取消、経過時間による移動量を説明。
- DAY-21とLAB-21へ連携。Nodeで明細ID、構文、固定コールバックキューと時刻差を検算。
- Chromiumで実rAF予約/取消、同一更新時刻、次フレーム、コード原文、相互リンク、360/1280px、公開サブパスを確認する。固定位置計算は実際の描画速度の測定ではない。
- 2026-12-19に公式範囲、WHATWG HTML Animation frames/Timers、MDNを照合。
