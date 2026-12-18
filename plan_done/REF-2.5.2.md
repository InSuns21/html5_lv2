# REF-2.5.2 IndexedDB

状態: 完了候補（実装PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 06:57 JST
成果物: `content/reference/2.5.2.json`
依存: INFRA-SCHEMA
対象: 2.5.2

## 実装
- 公式5明細を6節で整理。Web Storage比較、ファクトリ、接続、要求、トランザクション、CRUD、例外、版変更。
- DAY-24の4例を再利用し、LAB-24とリンク。

## 検証
- Node: 明細・公式用語・掲載コード一致・構文。
- Chromium: 実IndexedDBで4例の出力・実験DB消去・関連リンク・見出しフォーカス・360/1280px・公開サブパス。
- 保存拒否・容量超過・blocked実配送・手動目視・他ブラウザは今回未検証。ローカルgitはDNS失敗のためCIで実行する。
