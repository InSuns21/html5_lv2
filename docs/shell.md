# 共通UIのローカル確認

```sh
npm run preview
```

http://127.0.0.1:4173 を開く。Node 22以上。previewは計画と検証済み教材を整理したローカル専用サイト（.build/site）。リポジトリのルートや未検証教材、実行ラボのソースは検証済みのworker/iframe例のみJSONテキストとして格納し、実行可能なファイルとしてはコピーしない。GitHub Pages公開はINFRA-PAGESとAUDIT-SECURITY完了まで行わない。

ハッシュルート: #home / #lessons / #references / #labs / #quizzes / #cheatsheets / #mocks。個別教材は #day-03 や #ref-2.5.1、節は #day-03/DAY-03-s1。未実装教材も計画名で検索できるが、本文を偽装しない。リンクは安定IDを使用。公式小項目別索引は9分野、技術用語の検索は公式詳細台帳と対応する。

src/model.js はルートと索引の純粋関数、src/render.js は安全なテキスト・表・図・コード・出典の描画、src/app.js は遷移とテーマ。ユーザーや教材由来のHTMLを注入・実行しない。隔離したコード実行はローカル専用で提供する。学習履歴、模試・問題演習、チートシートの一括開閉・自己評価は後続計画。個別穴埋めはネイティブdetailsで表示可能。

ブラウザ検証: npm install --no-package-lock、npx playwright install chromium webkit、npm run test:browser。Chromium/WebKitで索引、ルート、幅360/1280、テーマ、キーボード、テキスト描画を確認する。実教材がない場合の描画はテスト内の仮データで行い、配布用データには含めない。フォントはBIZ UDPゴシックを優先するが、未インストール端末ではシステムの日本語ゴシックへフォールバックする。全UI・WCAG監査はAUDIT-RELEASEで実施する。
