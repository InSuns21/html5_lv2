# REF-2.8.5 ナビゲーション計測

状態: 完了候補（CI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:49 JST
成果物: `content/reference/2.8.5.json`
依存: INFRA-SCHEMA
対象: 2.8.5

## 実装・検証
- 公式明細4件と公式列挙の旧PerformanceTiming全20プロパティを5節で網羅。旧・現行の時間基準、DNS/TLS/応答/DOM/loadの差、操作・画像計測、欠損・キャッシュ・公開制約を整理。
- 2026-12-19に公式範囲、W3C旧・現行Navigation Timing、Resource Timing、DOM、MDNを照合。DAY-32/LAB-32と連携。
- Nodeで明細、語彙、構文、固定計算を検証。Chromiumで掲載コードを専用ローカルページで実行し、実ナビゲーション、クリック、画像、相互リンク・公開経路・360/1280pxを確認する。CI結果はPRで確認する。
