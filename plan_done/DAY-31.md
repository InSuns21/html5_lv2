# DAY-31 Web Workers

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 18:37 JST

- 5節、公式2.8.1の3明細を公式資料とWHATWG仕様に照合。画面とWorkerの分離、作成・送受信・終了、構造化複製・転送・メモリ、利用制約、同期例外とerrorイベントを解説。
- 5本の固定コードを専用空白ローカルページで実Workerとして実行し、Node構文・範囲とChromium実測・コード一致・幅360/1280px・公開表示・見出し移動を検証する。
- Shared Worker、Service Worker、SharedArrayBufferは補足に限定。実機・手動目視・実メモリ計測は未実施。LAB-31を独立計画として残す。
