# LAB-24 IndexedDB（ローカル専用）

Node.js 22以上。リポジトリルートで `node content/labs/24/server.mjs` を実行し、専用ブラウザプロファイルで http://127.0.0.1:4184/ を開きます。

## 実験1
既定動作（中断）を選び実験1を実行します。初期レコードAを確定した後、Bへの更新とCの追加が成功しても、重複キーのaddでConstraintErrorとなると全更新が取り消されます。読み取り結果はA、undefined、undefinedです。preventDefault()（継続）を選んで再実行すると、先行した更新が確定しB、C、undefinedとなります。要求successとtransaction completeの違いを確認します。

## 実験2
versionchangeで閉じる設定で実行します。版1から2に変更するとき、旧接続にversionchange、新要求にupgradeneededが通知されます。blockedまで保持する設定では新要求のblocked通知を受けてから旧接続を閉じます。版2では既存データを保持しextraストアが増えます。低い版を指定したopenはVersionErrorです。

## 初期化と安全境界
実行ごとにランダム名のDBを作成して固定教材データのみを保存し、finallyで接続を閉じDBを削除します。実行中はページを閉じず、完了とdeletedを確認してください。途中終了で残ったデータは専用プロファイルで削除してください。他のDBの列挙・全削除は行いません。ログ消去は表示だけを消します。終了後はCtrl+Cでサーバーを停止してください。

サーバーはIPv4ループバックのみ、Hostを検証、固定2ルート以外を拒否し、CSPで外部通信・フォーム・フレームを禁止します。データ受信・保存APIはありません。公開版と学習サイト本体のDBを変更しません。容量超過・電源断は実験対象外です。

出典: https://w3c.github.io/IndexedDB/ 、公式出題範囲2.5.2（2026-12-18確認）。
