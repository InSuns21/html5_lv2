# LAB-35：TLS・Mixed Content・Secure Contexts

## 実験1：実際のHTTPとTLS、証明書検証

Node.js 22以上とOpenSSLを準備し、リポジトリルートで `node content/labs/35/server.mjs` を実行します。実験専用の自己署名証明書を一時生成し、127.0.0.1の4250（HTTP）と4251（HTTPS）だけで待ち受けます。証明書・秘密鍵は読取後に一時ディレクトリから削除されます。

Nodeの出力で、HTTPは暗号化なし、HTTPSの既定検証では自己署名証明書が拒否され、実験の証明書だけをCAとして渡した接続では検証成功とTLSバージョンが得られることを予測して確認します。TLSバージョンは環境で異なります。OSの信頼ストアやブラウザのセキュリティ設定は変更しません。HTTPSページで警告を無視して進む必要はありません。

専用の新規ブラウザプロファイルで http://127.0.0.1:4250/ を開き、「実際の状態を確認」を押します。HTTPでもループバックの例外でisSecureContextはtrueになり、crypto.subtleが使えます。固定文字列abcのSHA-256と実際のHTTP応答を確認します。「初期化」で表示を消去し、タブを閉じ、Ctrl+Cでサーバーを停止します。

## 実験2：通常のHTTP・HTTPS・Mixed Content・権限

npm install --ignore-scripts と npx playwright install chromium で依存・ブラウザを準備し、`node content/labs/35/browser-demo.mjs` を実行します。専用Chromiumコンテキストを作り、予約済み.testドメインおよび固定ループバックURLへの応答はPlaywrightで提供します。外部通信は遮断します。この実験はブラウザの実際の判定を観測しますが、.testオリジンの実TLS接続を検証したものではありません。TLSは実験1の実接続で検証します。

- 通常のHTTP、HTTPS、HTTPループバック、非安全な親に埋め込まれたHTTPS子のisSecureContext、crypto.subtle、getRandomValuesを比較します。
- HTTPページからの固定HTTP応答は読めます。HTTPSから同じ非信頼HTTPへのfetchは、CORS許可があってもMixed Contentとして拒否され、固定応答の処理に到達しません。
- HTTPS文脈で、実験用権限を明示的に付与したときだけ合成座標[35,139]を読み取ります。実際の位置情報を使用しません。安全なコンテキストであることと個別APIの権限は別の条件です。
- 終了時は権限と専用コンテキストを破棄します。通常のプロファイルは使用しません。

隔離：固定ルート・固定データ・Host/Origin/Sec-Fetch-Siteの検査・CSP・権限ポリシー・ループバック限定。公開教材では実行ソースやサーバーを配布しません。自己署名証明書は実験限りで、本番には使いません。

出典：RFC 9846、W3C Mixed Content、Secure Contexts、Web Cryptography、Geolocation（index.json参照）。
