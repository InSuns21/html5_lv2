# LAB-25 File API・Blob・FileReader

状態: 完了（実装PRのCI成功を条件とする）
担当: ChatGPT
開始: 2026-12-18 14:49:37 JST
成果物: content/labs/25/、Node・Chromium回帰テスト
対象: 2.5.3

- 固定隔離iframeで2実験。合成Fileと明示選択、FileList、1 KiB以下のテキスト読み取り、FileReaderの3形式・競合・中断を比較。
- 実ファイル名や内容を親ログへ送らず、textContent表示のみ。初期化でiframeを破棄。公開版は読解専用。
- Nodeで固定ソース契約・構文、Chromiumで実入力、読み取り形式、状態、HTML非解釈、容量制限、初期化、公開版・リンク・360/1280pxを検証する。手動目視・実機確認は未実施。
