# DAY-29 Server-Sent Events・通信比較

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 16:41 JST

- 5節でSSEの用途、EventSourceの状態・イベント、UTF-8形式、再接続・停止、XHR/WebSocketとの比較を解説。公式2.6.3の2明細を本文に対応。
- 3本のコード例を実SSE fixtureでChromium実測し、状態・イベント・再接続・MIME不一致を確認。Nodeで構文と明細、Chromiumでコード一致、公開表示、360/1280px幅を検証する。
- 名前付きイベント・複数行・Last-Event-IDのサーバー側観測はLAB-29へ残す。手動目視・実機確認は未実施。
