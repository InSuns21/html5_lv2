# LAB-31 Web Workers

リポジトリルートで `node content/labs/31/server.mjs` を実行し、専用ブラウザプロファイルで http://127.0.0.1:4195/ を開きます。公開サイトからは実行しません。

1. Workerを起動し、typeof document、window、selfを実測します。前二者はundefinedです。合計はメッセージで返ります。画面カウンターはメイン側で更新します。
2. terminateで終了し、再起動後にWorker内で例外を発生させ、ErrorEventのmessage、filename、linenoを観測します。
3. x=5の送信後に99へ変更しても、Workerには送信時の複製が届きます。加算後は6です。転送したArrayBufferの送信元は切り離されbyteLength=0、受信側は7,8,9です。関数送信はDataCloneErrorになります。
4. 初期化でWorkerを終了し表示を消去します。タブを閉じ、Ctrl+Cでサーバーを停止します。

固定スクリプト、ループバック限定、同一オリジンWorker、外部通信なし。任意コード入力や永続データはありません。