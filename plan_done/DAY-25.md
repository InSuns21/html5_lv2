# DAY-25 File API・Blob・FileReader

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 14:34:41 JST
成果物: content/days/25.json、Node・Chromium回帰テスト
対象: 2.5.3

- 5節、コード5例。公式3明細を本文で扱い、旧Blob.close()・lastModifiedDateは2013年草案と現行仕様を区別。
- 表示コードと実行ソースの同一性、合成ファイル選択・未選択、バイト数、各読み取り形式、状態、競合、中断、360/1280px、節リンク・公開ビルドをChromiumで検証する。
- Nodeで構文・明細・Blob/Fileの実行結果を検証する。実機・手動目視確認は未実施。LAB-25とQUIZ-25は別計画。
