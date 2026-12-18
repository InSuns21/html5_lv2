# LAB-29 Server-Sent Events・通信比較

状態: 完了（最終CI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 16:51 JST

- ローカル専用の2実験を実装。イベント形式・XHRとの比較、再接続・Last-Event-ID・HTTP 204・MIME型不一致・初期化を検証します。固定ルート、Host/Origin・Fetch Metadata検査、CSP、接続数・時間制限を維持します。
- 初回Browser shell 50251878604でPlaywright要求メタデータによるヘッダー取得が失敗。サーバーが実際に受信したヘッダーを観測する方式へ修正し、Content validation 50252285232 / Browser shell 50252284953 成功。Node 614件全成功。
- 最終CIで公開読解表示、実行コード非同梱、講義リンクを確認します。TLS・資格情報付きCORS・プロキシ越しの遅延・手動目視・実機確認は未実施です。
