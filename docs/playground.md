# 隔離実行基盤（ローカルプレビューのみ）

`npm run preview` で http://127.0.0.1:4173 を開きます。検証済みラボのコードを表示し、実行は明示的なボタン操作で開始します。LAB教材そのものは各LAB計画で追加します。

- worker: JavaScriptを編集可能。毎回新しい不透明オリジンのiframe内で、classic Workerを作り、別のBlobスクリプトとして教材コードを読み込みます。同期処理後も非同期ログを一定時間収集し、2.5秒の実行上限で終了します。停止・初期化・ページ移動でもコンテキストを破棄します。
- iframe: レビュー済みの固定HTML/CSS/JSのみ。スクリプトを許可した不透明オリジンでDOMとイベントを確認します。自由DOM編集は提供しません。無限ループを確実に止められるとは主張しません。
- local/device/legacy: 実行ボタンなし。明示的な環境・手順・期待結果を表示します。module、通信、永続ストレージなどは別途適切な環境で扱います。

## 安全境界と残余リスク

教材windowで任意コードを実行せず、allow-same-origin、トップ遷移、フォーム、ポップアップを許可しないsandboxを使用します。固定bootstrapと教材コードを分離。CSPで通信・外部スクリプト・フレーム・フォーム等を制限します。Workerは隔離フレーム内のBlobとして作成し、CSPを継承します。親はevent.source、originがnullであること、ランダムな実行ID、イベント型、文字列サイズを検証します。親の履歴・機密情報を渡しません。ログはtextとして表示し、1行2048文字・100件、ソースは各64KiB以下に制限します。ログ整形は循環参照やNaN・undefined・BigIntなどに対応しますがDevToolsの完全な再現ではありません。

任意コードのメモリ消費、巨大な構造化複製、ブラウザのプロセス共有、固定DOM例の自己ナビゲーション、CSPで抑えられない経路などを完全に排除したとは主張しません。安全監査前のため実行はlocalhost/127.0.0.1/[::1]に限定し、GitHub Pages用の公開ビルドには含めません。AUDIT-SECURITYで追加の脅威モデル、ブラウザ別の通信・停止・履歴分離を検証し、必要なら自由実行を公開対象から除外します。

参照（2026-12-16確認）:
- https://html.spec.whatwg.org/dev/iframe-embed-object.html
- https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
- https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy
