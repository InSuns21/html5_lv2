# REF-2.6.3 SSE

状態: 完了候補（CI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:43 JST
成果物: `content/reference/2.6.3.json`
依存: INFRA-SCHEMA
対象: 2.6.3

## 実装・検証
- 公式明細2件、EventSourceの構文・状態・イベント・UTF-8形式・再接続・停止・通信比較を4節で整理。
- 公式範囲、WHATWG HTML、MDNを2026-12-19照合。DAY-29/LAB-29と連携。
- Nodeテストで明細・構文・LABリンクを確認し、Chromiumテストで掲載コードを専用SSEサーバーに対して実行、出力、相互リンク、公開サブパス、360/1280pxを検証する。CI結果はPRで確認する。
