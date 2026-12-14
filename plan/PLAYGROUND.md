# コード実験設計・安全要件

予測→実際のブラウザ挙動→理由→条件変更。全例にmode,source,expected,context,requirements,reset,sourceRefs,test。自由編集、固定例、ローカル、歴史説明を区別。模擬と実行結果を混同しない。

|mode|用途|制約|
|---|---|---|
|worker|純粋JS、型、関数、Promise|隔離したWorker、時間/ログ上限、terminate。DOM/Windowは別|
|iframe|HTML/CSS/JS、DOM、イベント、Canvas、SVG、メディア、選択File|sandbox=allow-scripts、不透明オリジン、ネットワーク制限|
|local|Storage、IndexedDB、History、Window間、Worker、通信、CORS、Service Worker|明示的localhost起動、2オリジン、固定データ、専用プロファイル推奨|
|device|位置情報・方向|ユーザー操作による権限要求、拒否/非対応、送信・永続化なし。固定データは模擬|
|legacy|AppCache、廃止イベント等|歴史仕様・状態図・読解。実行不可を明示、現代代替は別ラボ|

任意コードを教材windowや同じオリジンで実行しない。iframeにallow-same-origin、トップ遷移、ポップアップ、フォーム等を無条件許可しない。Workerも教材オリジンにアクセスできない隔離コンテキストで起動。CSPで通信・リソース制限、ナビゲーション等の残余経路も脅威モデルに含める。iframeの無限ループを止められる保証はない。自由DOM編集の資源枯渇を検証し、安全要件を満たせなければ固定例/ローカル専用とする。別オリジンが必要なら設定確認。同じGitHub Pagesホストの別パスは別オリジンではない。親へのpostMessageはevent.source、期待origin（opaqueはnull）、実行ID、スキーマ、サイズを検証。ログはテキストとして表示、HTML注入禁止。実行ごとに初期化、機密情報・履歴を渡さない。停止/初期化、例外、未処理rejection、循環参照・特殊値、ログ上限を検証。未解決の危険は公開ブロッカー。

localhost2ポートのfixtureは固定JSON、WebSocket echo、SSE、CORS許可/拒否、OPTIONS、ヘッダー/状態コード。TLS/Mixed Contentは専用テストホスト・証明書、localhost例外を明示。外部の無料echoに依存しない。Service Workerは教材を制御しない別オリジン/専用スコープ、解除とキャッシュ削除。GitHub Pagesだけで任意のサーバー応答を実装できると主張しない。権限・ネットワークなど環境依存は条件分岐と範囲で検証。

試験モードは実行不可、学習モード/解答後は実ソースにリンク。PlaywrightでChromium/Firefox/WebKitのログ、DOM、例外、通信、拒否、履歴隔離、停止/初期化を検証。実機や旧APIで自動化不可なら根拠・手順・結果・未確認項目を記録。