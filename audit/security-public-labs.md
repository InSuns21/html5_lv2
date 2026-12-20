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

## 予備監査の追加証拠（#419 マージ後）

- #419 最終 head `ac5cc84fd05fa4b65b0f817b20d6dcb9d825161b`: [Content validation](https://github.com/InSuns21/html5_lv2/actions/runs/50573227847) 成功、[Browser shell](https://github.com/InSuns21/html5_lv2/actions/runs/50573227844) Chromium 607件成功（4.5分）。4件追加回帰が成功。独立承認の代わりではありません。
- 前回 main `ecd79ae10e62a745f3baebadd84af3141c7314e5` の [Pages workflow](https://github.com/InSuns21/html5_lv2/actions/runs/50568411866) は build/deploy ともに成功し、ログに https://insuns21.github.io/html5_lv2/ を記録。実URLからの表示・応答ヘッダー・実配布物の直接確認は未完了。
- `tests/browser/lab-public-security-probes.spec.mjs`: 合成loopbackサーバーの受信件数を使う Worker XHR/WebSocket 試験、固定DOMの権限・Cookie・トップ遷移・popup、実際の旧run IDと上限超過/不正形式メッセージを追加。試験結果は実行CIを参照。自己ナビゲーションと厳密な資源隔離は未完了。
- `playwright.audit-webkit.config.mjs` と独立した補助workflowで WebKit の実測を試行。既存必須Chromiumの設定・CIは変更しない。補助workflowの成否とは別に、インストール・テストの実際の outcome を記録する。未実測・失敗・skipはWebKit合格を意味しない。
- 公開ホストの設計候補: [MDN frame-ancestors](https://developer.mozilla.org/ja/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) と [CSP sandbox](https://developer.mozilla.org/ja/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox) は meta で代替できない。GitHub Pagesとは別の資格情報不要な専用originでHTTPヘッダーを設定できるホストが必要。例えば [Cloudflare Pagesのカスタムヘッダー](https://developers.cloudflare.com/pages/configuration/headers/) は検討候補に過ぎず、サービス選定・アカウント・デプロイは未承認/未実施。現行のlocalhost制限と通常公開 read-only を維持する。

### 固定DOMのソース再読・権限試験の追補（2026-12-20）

- 31固定DOM例の実ソース（HTML31、JS31、CSS1）を再読した。対象は LAB-11/12/13/14/15/19/20/21/22/25 の DOM_PINS 全件。外部資源へのURL指定、外部通信・トップ/自己遷移を目的とする処理は確認されなかった。LAB-12-form は preventDefault と合成submit、LAB-22は生成WAV/Canvasのみ、LAB-25-selection は1 KiB以下の選択ファイルをiframe内にtextContentで表示し、ファイル名・本文を親ログへ送らない。LAB-12-form / LAB-14-keyboard / LAB-14-drag は入力値をログへ送るため、候補UIに合成データのみ使用する注意を追加。これは実装担当者の再読であって独立承認ではない。ピン・ソース自体は変更なし。
- #420 初回 head `edb32d40791235ef8c10e0d36222495d5955c48a`: [WebKit補助](https://github.com/InSuns21/html5_lv2/actions/runs/50573868760) 実テスト12件成功。[Chromium](https://github.com/InSuns21/html5_lv2/actions/runs/50573868670) 609成功、1失敗（親へのテスト権限付与後のiframe内 geolocation Permissions API が granted を返す）。query結果だけで実アクセスの許否は判断できない。実際の getCurrentPosition が PERMISSION_DENIED (1) で失敗すること、および利用可能なら feature policy の拒否を確認する試験へ改修。query結果もログに残す。実アクセス成功・時間切れを合格にしない。修正後のCIを確認するまで未判定。

## #420 最終CIとレビュー資料

- 最終 head `4bb3c9d8bd0c412bf69120e95633a28b63668f00` は [Node](https://github.com/InSuns21/html5_lv2/actions/runs/50574483221) 1,258件、[Chromium](https://github.com/InSuns21/html5_lv2/actions/runs/50574483238) 610件、[WebKit補助](https://github.com/InSuns21/html5_lv2/actions/runs/50574483215) 12件成功、失敗0。WebKitの12件は全67候補例の完全な互換性検証ではない。
- Chromium: 合成親権限付与時の geolocation query=granted、Feature Policy=false、実際の getCurrentPosition は PERMISSION_DENIED (1)。WebKit: query=denied、Feature Policy introspection APIなし、実APIは同じ拒否コード1。どちらもカメラ・マイクのquery=denied、opaque iframe内Cookie取得不可。合成試験のみの結果で実ホストの保証ではない。
- Worker候補36例の元JS（LAB-02〜10、26）も再読。元例には外部通信・権限要求を目的とする処理なし。自由編集コードは別途任意コードとして隔離する。厳密なCPU・メモリ・構造化複製の資源上限は保証しない。
- 追加回帰: 未承認親originの埋め込み拒否、別の許可済みrunnerへ遷移した場合の停止、合成loopbackへの自己遷移の受信件数と停止を区別して記録、ビルド後に追加された未許可ファイルを候補親サーバーから配信しないこと。通常dist、候補ピン、公開解禁判定は変更しない。自己遷移の受信件数が正の場合は防止成功とはしない。実測結果は追加PRのCIを参照。

### 独立レビュー引き継ぎ

独立したレビュー担当は `node scripts/lab-public-migration.mjs` で対象96例のソースSHA-256、候補67例の正規化ソースSHA-256・ポリシー版・例ID・残余リスクを再生成すること。対象コミットSHAを固定し、承認対象をモード別・例ID別に記録し、拒否・未確認の例を読解専用に残すこと。候補外29例に許可は与えない。実ホストの親originと隔離origin、実HTTPヘッダー、独立レビュー担当・レビュー記録、リポジトリ管理者の明示承認は未取得。候補のハッシュ台帳は承認済みの公開許可リストではない。
