# DAY-24 IndexedDB

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 14:14:00 JST
成果物: `content/days/24.json`、Node・Chromium回帰テスト
対象: 2.5.2

- 6節、実コード4例。公式5明細（比較、factory、request、database、records）を本文で扱う。
- 実コードの出力・ロールバック・版変更・実験DB削除を専用ローカルオリジンのChromiumで検証し、公開表示、節リンク、360/1280pxも確認する。
- 版変更、同期例外・非同期エラー、要求成功とトランザクション完了を区別。手動目視・実機確認は未実施。
