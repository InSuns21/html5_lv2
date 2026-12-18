# CHEAT-2.5.3 File API

状態: 完了候補（実装PRのCI成功をマージ条件とする）
担当: ChatGPT
成果物: `content/cheatsheets/2.5.3.json`
依存: INFRA-SCHEMA, INFRA-SCOPE
対象: 2.5.3

- 公式3明細、5節36穴。FileList、Blob/File、旧仕様、読み取り形式、非同期状態と中断を復習。
- 公式範囲・現行W3C File API・2013年W3C草案・MDNを2026-12-19に照合。旧close()・lastModifiedDateは現行仕様と分離。
- Nodeで安定ID・明細・全正答と合成File/Blobを、Chromiumで穴埋めUI（個別/節/全表示、キーボード、明暗、印刷イベント、弱点履歴、360/1280px、公開サブパス）と合成FileList/FileReaderの結果を検証する。
- 実ファイルや外部通信を使わず、公開実行解禁は行わない。実機・手動目視・印刷紙面は未確認。
