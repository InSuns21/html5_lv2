# LAB-PUBLIC-07 公開実行の予備監査（2026-12-20）

状態: **独立レビュー・明示承認未取得。公開解禁不可。計画は作業中。**

基準 main: `ecd79ae10e62a745f3baebadd84af3141c7314e5` (PR #417)、claim #418 後 main `20d4c732e78ff15fb0c19c1bdf4258836a8052c9`。
本書は既存実装を担当した ChatGPT による予備監査であり、独立レビューの代替ではありません。旧 `audit/security.md` の禁止結論を変更しません。

## 確認済みの証拠

- PR #417 の最終 head `19d853cdc6eda59a15647ea6d000af79bd3de440` の [Content validation](https://github.com/InSuns21/html5_lv2/actions/runs/50567896842): Node 1,258/1,258、207計画・166教材、通常 dist 215ファイル、候補67例生成。
- 同 head の [Browser shell](https://github.com/InSuns21/html5_lv2/actions/runs/50567896947): Chromium / Chromium candidate 603件成功（4.6分）。
- claim #418 の [Content validation](https://github.com/InSuns21/html5_lv2/actions/runs/50573016793): Node 1,258/1,258。 [Browser shell](https://github.com/InSuns21/html5_lv2/actions/runs/50573016908) は管理Markdownだけの変更のためブラウザ起動を省略。
- 34 LAB、96例の内訳: Worker候補36、固定DOM候補31、専用環境27、実機1、旧仕様1。全36 DAY・28 REFの例導線は `audit/labs-public-integration.md`、例単位の分類は `audit/labs-public-migration.md`。
- 候補の親と実行文書はそれぞれ 127.0.0.1:4175 と 127.0.0.2:4176。候補サーバーの固定CSP・frame-ancestors・sandbox・Permissions-Policyを実装から確認。通常公開は dist のみをアップロードする。GitHub Pages 本番で同等の隔離オリジンとHTTPヘッダーを実際に取得できることは確認されていない。

## 脅威ごとの証拠と残責務

| 脅威 | 既存のコード・回帰証拠 | 残責務 |
|---|---|---|
| 親DOM・履歴・ストレージ | candidate-worker.js / candidate-frame.js / candidate-dom-frame.js のopaque sandboxと送信元確認。lab-candidate.spec / lab-candidate-dom.spec で親DOM、storage、origin、履歴不変 | Cookie・同一サイト資格情報付き要求、本番別オリジンを独立検証 |
| 通信・外部資源 | CSP connect-src none、Worker fetch/importScripts、固定DOM fetch拒否。runnerの固定文書配信 | XHR/WebSocket等の実測範囲を明確化。ブラウザ固有の通信経路・自己遷移は未確認 |
| 自己/トップ遷移、popup/download | sandbox allow-scriptsのみ、親frame-src固定URL、再loadで破棄 | 事前遮断と事後停止を区別し、合成fixtureで実測。遮断できない場合は該当モード非公開 |
| 権限 | iframe allow属性および候補サーバー Permissions-Policy | 実ブラウザの拒否・prompt非発生、公開ヘッダーを確認 |
| 偽・古いメッセージ、巨大データ | source/origin/runId/own key/長さ検査、既存偽ログ試験、normalizeSourceのUTF-8上限 | 正しい形の古いrun、配送負荷、巨大構造化複製について独立検証。ハンドシェイクは認証秘密ではない |
| 資源消費 | Worker時間/ログ上限、terminate、無限ループ・ログ洪水・切替・初期化回帰、子Workerコンストラクター抑制 | 厳密なCPU/メモリ制限はない。子Worker対策は多層防御に留まる。DOM同期無限ループの停止保証なし |
| 注入 | 固定DOMソースのSHA-256、ログ・読解はテキスト、改変ソースのfail-closed | 固定例の個別再読・公開許可リストの再承認 |
| 配布・供給網 | 通常distはrunner/fixture非配布、候補と別ディレクトリ。Prism固定バージョン・CDNなし | 実本番成果物、HTTPヘッダー、復旧後の実URL・キャッシュ確認 |
| 自動実行・模試・復旧 | UIは明示操作、移行UI回帰、通常公開 read-only。Pagesはdistのみ | 追加回帰をCIで確認。実際の公開解禁・ロールバックは未実施 |

## 今回追加する検証

`tests/browser/lab-public-security-audit.spec.mjs` は候補の全32隔離文書（Worker管理1、固定DOM31）のレスポンスヘッダー、直接開いた文書の非実行、通常distのURLフラグによる解禁防止、候補模試の実験導線・runner非生成を検証します。結果は当該PRのCIログで確認します。既存の実行許可リスト・通常distのCSP・公開用rendererは変更しません。

## モード別暫定判定

| モード | 判定 |
|---|---|
| Worker | 候補のみ。公開不可（本番隔離、独立レビュー、未実測脅威、承認待ち） |
| 固定DOM | 候補のみ。公開不可（固定ソース再読、ナビゲーション等の残余リスク、独立レビュー、承認待ち） |
| local/device/legacy | 現行の読解・専用環境・実機・歴史説明を維持 |

WebKit補助実測は未実施。Chromiumの成功をWebKitの成功として扱いません。独立レビュー担当者、承認対象のコミット/モード/例ID/ソースハッシュ/ポリシー版、必要ヘッダーを返す専用公開オリジンの情報が必要です。これらを確認するまで `plan_progress/LAB-PUBLIC-07.md` を維持し、AUDIT-RELEASEに進みません。公開許可リストを生成した候補は承認済み公開許可リストではありません。
