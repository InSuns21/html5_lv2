# DAY-28 WebSocket

状態: 完了（CI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 16:11 JST

- HTTPとの比較、接続状態、イベント、bufferedAmount、バイナリ、切断・例外・再接続、ws/wssを5節で整理。
- 公式2.6.1の3明細・WHATWG・RFC 6455を照合。サーバー実装は試験範囲外として区別。
- 4コード例を既存のローカルfixtureとChromiumで実通信検証。Node構文・範囲対応・公開読解版・画面幅もCIで確認する。
