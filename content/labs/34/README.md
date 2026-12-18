# LAB-34：CORS専用実験

リポジトリルートで Node.js 22以上を使い `node content/labs/34/server.mjs` を実行し、専用の新規ブラウザプロファイルで http://127.0.0.1:4240 を開きます。もう一方は http://127.0.0.1:4241 です。学習サイト・共通fixtureとは別のオリジンです。

1. 開発者ツールのNetworkを開き、ログを消して「通常のGET」「プリフライト許可」「プリフライト拒否」を順に実行します。実際のOPTIONS/GET、Origin、Access-Control-Request-Method、Access-Control-Request-Headers、Allowヘッダーを確認します。通常のGETはOPTIONS不要、許可ではOPTIONS→GET、拒否ではOPTIONSだけです。キャッシュ期間は0です。
2. 「ヘッダー公開」「ヘッダー非公開」を比較します。どちらもHTTP 200、JSON value=42、X-Quota: 7を返しますが、JavaScriptから読めるのは公開側だけです。
3. 「認証情報なし・ワイルドカード」「include・ワイルドカード」「include・明示オリジン」「include・認証情報許可なし」を比較します。includeでは実Cookieがない場合もオリジンのワイルドカードを許容しません。ここで検証するのはCORSの認証情報モードの判定で、実アカウントやCookie認証ではありません。
4. 初期化で通信を中断し、表示を消去します。ブラウザタブを閉じ、Ctrl+Cでサーバーを停止します。

## 隔離

IPv4ループバック、Hostと要求元Originの固定照合、固定ルート、固定合成JSON、CSP、同時接続・ヘッダー・タイムアウト制限。CORS用のワイルドカードは固定の対向オリジンからの要求に対してだけ返します。サーバーはCookie、認証情報、個人データを読取・記録・発行せず、任意URLやファイルパス、外部通信、永続化はありません。HTTPで公開しないでください。テスト用の受信トレースは最大64件の固定ルート・メソッド等のみをメモリに保持し、HTTPから取得できません。

参照: WHATWG Fetch Standard (https://fetch.spec.whatwg.org/) / URL Standard (https://url.spec.whatwg.org/#origin)（2026-12-18確認）。
