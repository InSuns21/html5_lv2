# ローカル2オリジン通信実験

Node.js 22以上。リポジトリルートで `npm install --no-package-lock` と `npm run fixtures` を実行し、専用ブラウザプロファイルで http://127.0.0.1:4180 を開きます。もう一方のオリジンは http://127.0.0.1:4181 です。ポートが違うため別オリジンです。教材のプレビュー（4173）とは分離しています。終了は Ctrl+C。外部echoサービスは使いません。

|操作|予測・観測する内容|
|---|---|
|同一オリジンXHR|200、固定JSON、X-Fixtureヘッダー|
|CORS許可|別ポートから200、応答をJavaScriptで読める|
|CORS拒否|サーバーは200でもXHRはerror、status=0|
|プリフライト|X-Fixture要求ヘッダーによりOPTIONS→GET|
|HTTP 404|HTTP応答なのでload、status=404|
|WebSocket|open→送信→echo message→close|
|SSE|id 1〜3のイベント。3番目でクライアントからclose|
|postMessage|別オリジンの固定iframeからpong、送信元とorigin照合|

開発者ツールのNetworkで実際のヘッダーと応答を確認してください。CORSはブラウザの読取制限であり、サーバー側認証の代わりではありません。

## 安全境界

- IPv4ループバックだけにbind。HostとWebSocketのOriginを厳密に確認。CORS許可は2オリジン限定、credentialsは許可しません。
- 固定ルートのみ、ファイルパス・URLの任意指定、外部転送、永続化、ユーザーコード実行、機密データはありません。WebSocketのechoは1024バイト以内、接続時間・同時接続数・SSE数を制限します。
- 公開Pagesや通常のプレビューにこのサーバーを組み込まないでください。教材の履歴にアクセスしないよう別オリジンと専用プロファイルで確認してください。ポートが違ってもCookieは必ずしも分離しません。
- TLS/Mixed Contentの実測には別途専用テストホストと証明書が必要です。localhostの安全なコンテキスト例外を一般のHTTPサイトと混同しないでください。TLS実験はLAB-35で扱います。Service Worker実験は別スコープ・解除・キャッシュ削除が必要です（LAB-33等）。

## 参照（2026-12-16確認）

- https://fetch.spec.whatwg.org/ （CORS・preflight）
- https://html.spec.whatwg.org/multipage/server-sent-events.html
- https://websockets.spec.whatwg.org/
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- https://github.com/websockets/ws/releases/tag/8.23.2

Nodeの回帰テストとChromiumで実通信を検証します。初回実装時はWebKitでも検証済みですが、以降の必須CIはChromiumのみです。模擬ログではありません。個別LAB教材のコード・期待結果の検証、TLS・Service Workerの実験、公開の安全監査は後続計画で行います。
