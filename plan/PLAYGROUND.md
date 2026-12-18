# コード実験設計・安全要件

予測→実際のブラウザ挙動→理由→条件変更。全例にmode,source,expected,context,requirements,reset,sourceRefs,test。自由編集、固定例、ローカル、歴史説明を区別。模擬と実行結果を混同しない。

|mode|用途|制約|
|---|---|---|
|worker|純粋JS、型、関数、Promise|隔離したWorker、時間/ログ上限、terminate。DOM/Windowは別|
|iframe|HTML/CSS/JS、DOM、イベント、Canvas、SVG、メディア、選択File|sandbox=allow-scripts、不透明オリジン、ネットワーク制限|
|local|Storage、IndexedDB、History、Window間、Worker、通信、CORS、Service Worker|明示的localhost起動、2オリジン、固定データ、専用プロファイル推奨|
|device|位置情報・方向|ユーザー操作による権限要求、拒否/非対応、送信・永続化なし。固定データは模擬|
|legacy|AppCache、廃止イベント等|歴史仕様・状態図・読解。実行不可を明示、現代代替は別ラボ|

任意コードを教材windowや同じオリジンで実行しない。iframeにallow-same-origin、トップ遷移、ポップアップ、フォーム等を無条件許可しない。Workerも教材オリジンにアクセスできない隔離コンテキストで起動。CSPで通信・リソース制限、ナビゲーション等の残余経路も脅威モデルに含める。iframeの無限ループを止められる保証はない。自由DOM編集の資源枯渇を検証し、安全要件を満たせなければ固定例/ローカル専用とする。別オリジンが必要なら設定確認。同じGitHub Pagesホストの別パスは別オリジンではない。親へのpostMessageはevent.source、期待origin（opaqueはnull）、実行ID、スキーマ、サイズを検証。ログはテキストとして表示、HTML注入禁止。実行ごとに初期化、機密情報・履歴を渡さない。停止/初期化、例外、未処理rejection、循環参照・特殊値、ログ上限を検証。未解決の危険は公開ブロッカー。

localhost2ポートのfixtureは固定JSON、WebSocket echo、SSE、CORS許可/拒否、OPTIONS、ヘッダー/状態コード。TLS/Mixed Contentは専用テストホスト・証明書、localhost例外を明示。外部の無料echoに依存しない。Service Workerは教材を制御しない別オリジン/専用スコープ、解除とキャッシュ削除。GitHub Pagesだけで任意のサーバー応答を実装できると主張しない。権限・ネットワークなど環境依存は条件分岐と範囲で検証。

試験モードは実行不可、学習モード/解答後は実ソースにリンク。PlaywrightでChromiumのログ、DOM、例外、通信、拒否、履歴隔離、停止/初期化を検証。実機や旧APIで自動化不可なら根拠・手順・結果・未確認項目を記録。

## 公開実行 v2 設計（LAB-PUBLIC-01、2026-12-19）

状態: **設計確定。公開解禁は未承認**。2026-12-16の `audit/security.md` の結論・実測証拠は維持します。本節は後続 LAB-PUBLIC-02〜07 の受入基準であり、現行公開版の許可を変更しません。

### 1. 配布境界と実行モード

|モード|公開候補の能力|公開許可の必要条件・代替|
|---|---|---|
|worker|信頼できる学習者自身の純粋JS（classic script）編集、明示実行、Console、停止・初期化。DOM・Window・永続データはなし|不透明originの管理フレーム内で専用Workerを作成。通信遮断、停止・ログ制限を実測。子Workerやメモリ・CPU・メッセージ配送の残余リスクを独立監査。未承認なら読解/localhost|
|iframe|レビュー済みの固定HTML/CSS/JSのPreview/Console、明示実行・閉じる・初期化|許可リストの例IDと固定ソースを照合。ネットワーク/遷移・権限・親アクセスを検証。自由DOM編集、任意URL入力、外部資源、停止不能な例は禁止。停止を保証せず「プレビューを閉じる」と表示|
|local|既存の専用localhost手順のみ|2オリジン通信、Storage/IndexedDB、History、Worker環境等の必要条件を明記。公開候補で実行に格上げしない|
|device|既存の実機・権限手順、固定データによる明示的な模擬|公開runnerから権限を要求しない。模擬を実測と呼ばない|
|legacy|歴史仕様の読解と現代代替へのリンク|実行不可。現行APIと混同しない|

許可単位はモードだけでなく **例ID・ソースのSHA-256（UTF-8、決定的な順序で正規化したHTML/CSS/JS）・実行コンテキスト・承認したランナー/ポリシー版** とします。変更で既存承認を無効化し、未知の値、未検証文書、未完了計画、未承認例は読解専用へ倒します。Workerの編集後のコードは学習者の入力であり、教材原版のハッシュを照合するだけで編集コードの安全を保証しません。ソースの貼り付け・自動実行・共有URLからの実行を誘導しません。模試中は読解・実行導線を出しません。

### 2. オリジンとCSPの設計

```text
教材ページ（履歴・索引・表示）        通信: 実行ID＋ソース / bounded events
   ├─ 通常 dist: read-only           生成物にrunnerなし
   └─ 隔離候補: iframe sandbox=allow-scripts
                ├─ 管理文書（opaque origin、固定bootstrap）
                │   └─ 専用Blob Worker（純粋JS、終了可能）
                └─ 固定DOM例（別の新規opaque frame、自由編集なし）
```

教材のwindow、同一originの実行コンテキストで学習者コードを実行しません。sandboxに allow-same-origin、allow-forms、allow-popups、allow-top-navigation、allow-downloads を追加しません。親が渡すのは明示操作された例のコードと実行設定だけです。履歴、Cookie、認証、URLパラメータ、ユーザー識別子は渡しません。Permissions Policyで少なくとも位置、カメラ、マイク、センサー等を拒否し、referrerpolicy=no-referrerとします。

同じGitHub Pagesホスト上の別パスは別originではありません。隔離フレーム自体のoriginは sandbox によりopaqueとなりますが、そのURLへのネットワーク要求は別問題です。Cookieを含む同一サイトの要求、自己ナビゲーション、ブラウザのプロセス共有を同一視しません。候補は既存ローカル環境でまず実測し、公開時に独立した資格情報不要の専用オリジンが必要なら、その設定・実際のURL・応答ヘッダーを確認するまで解禁しません。

|対象|ポリシーの設計目標（候補、未実測）|
|---|---|
|通常の教材親|現行 `scripts/build.mjs` のCSPを維持。frame-src 'none'; worker-src 'none'; script-src 'self'; connect-src 'self'。実行モジュールは非配布|
|候補の教材親|default-src 'none'、script/style/connectは教材の必要なselfのみ、imgはself/data、frame-srcは固定runner文書のURLだけ（候補環境の実際の絶対URLに基づく）。worker-src 'none'、object/base/formはnone。blob/dataや任意originをframe-srcに広く追加しない|
|Worker管理文書|固定の静的HTML＋固定bootstrap（生成時ハッシュ）、script-srcはそのハッシュと必要なblob、worker-src blob:、connect/img/media/font/frame/object/base/formはnone。WorkerのコードはBlob由来のため継承するCSPを実測する。evalや任意URLのimportは許可しない|
|固定DOM管理文書|固定bootstrapとレビュー済みスクリプトのみ（ハッシュまたは必要なblob）、styleは例に必要な固定CSS、img/media/fontは必要なローカル生成データのみ。worker/connect/frame/object/base/formはnone。不要なinline script/handlerを開放しない。実際の例が満たせなければ読解/localhost|

現行の `srcdoc` は親のCSPを継承し、子のmeta CSPで親の禁止を緩められません。したがって親の worker-src none / script-src self と、子のBlob Worker・bootstrap許可を独立させる候補は **固定URLの独立文書** を第一案にします。親が動的に任意HTMLをsrcdocへ書く案や、親CSPにunsafe-inline/blobを広く加える案は採用しません。独立文書を直接開いた場合は埋め込み元とのハンドシェイクなしに実行しないこと、想定外の親・origin・ロード失敗では読解へ戻ることを確認します。meta CSPにはHTTPヘッダーでしか利用できない機能があるため、GitHub Pagesだけで任意の応答ヘッダーを設定できるとは仮定しません。必要なヘッダー・隔離が確保できないモードは公開しません。

### 3. 既存実装との比較と再利用

- `src/playground/model.js`: normalizeSource、UTF-8上限、isRunnerEvent、formatValueを再利用候補とします。未知キー拒否、境界値、文字列化の回帰を追加します。
- `sandbox.js`: 固定bootstrap、ランダム実行ID、source/originチェック、Workerを別classic scriptとして読み込む設計、停止とBlob URL解放を継承。localhostガードを単に外すことは禁止します。候補ビルド専用の能力判定、固定文書、親子のハンドシェイクとCSPに置き換えます。Worker/DOMでポリシーを分離します。
- `ui.js`: タブ、明示実行、停止/閉じる、初期化、実ログと期待値の分離、画面遷移時disposeを再利用。候補であっても承認モードと例のみ編集/実行可。read-only.js は通常配布・停止時の代替として維持します。
- FCG1（統計教材）の「コード編集→実行結果、opaque iframe、明示操作、静止代替、無限ループの残余リスク」をUI参考にします。数値描画用の自由DOMコードをそのまま公開する根拠にはしません。今回の純粋JSはWorkerを優先し、固定DOMを分離します。
- 新規実行依存ライブラリは原則不要。既存Prismの固定バージョン、ライセンス、外部CDNなし、DOMテキスト挿入を維持。候補の依存と生成物を明示し、インストールスクリプト実行や動的な外部依存を増やす場合は別途審査します。

### 4. 脅威・受入テスト・残余リスク

|脅威|対策 / 必須検証（候補で追加）|残余・判定|
|---|---|---|
|親DOM、履歴、Storage、Cookie、同一ホストの他プロジェクト|opaque sandbox、親データ非送信。合成履歴・Cookie・DOMへの読み書き拒否、親URL/履歴不変、別パスへの要求を合成fixtureで観測|同一ホスト別パスは隔離でない。資格情報付き要求が残る場合は専用originか読解|
|通信と資源|connect-src none、外部script/img/media/frame拒否。Workerのfetch/XHR/WebSocket/importScripts、固定DOMの画像・CSS・通信・フォーム等をリクエストカウンタで検証|CSPは全通信経路の証明ではない。WebRTC等のブラウザAPI・子Workerの経路も監査対象。許可外要求があればブロック|
|自己/トップ遷移、popup、download|sandbox権限なし、親frame-src限定、固定DOMコードレビュー、想定外のloadで破棄。合成URLへの遷移・popup・downloadを観測|自己遷移はsandboxのみで禁止できない。load検知は事後。CSPによる遮断を実測し、遮断不能なら該当例/モード非公開|
|権限|Permissions Policy、権限を必要とする例はdevice/local。拒否・権限promptの不出現を確認|ブラウザ差・ヘッダー制約。拒否保証のない例は除外|
|偽造/古いpostMessage、巨大データ|sourceが当該frame/Worker、opaque origin null、親側の正確なorigin、実行ID、own key、型・サイズ・状態を送受信双方で検証。opaque宛の'*'は固定frameへの送信に限定。誤送信、リプレイ、未知kind、上限超過、古いrunを試験|コード自身のログは信用しない。構造化複製前に巨大データを阻止できない。独立監査で配送/フラッド負荷を評価|
|CPU・メモリ・ログ|各ソース64KiB、ログ100件・1行2048文字、Worker実行2.5秒、起動5秒の既存上限を出発点。1画面1実行、停止・遷移・連続実行で全フレーム/URL/タイマー破棄。while(true)、例外、ログ洪水、子Workerを制御された試験で検証|親タイマーも実行環境に依存。厳密なメモリ上限はない。DOMは停止保証なし、自由編集は許可しない。ブラウザ応答が維持できないモードは非公開|
|HTML/コード注入|親はtextContent等で表示、bootstrapとソースを分離、DOM解釈は固定の隔離例のみ。文字列のタグ・イベント属性・ログで親要素/要求が発生しないことを確認|表示と実行を混同しない。悪意ある例やレビュー不能な変更は許可しない|
|依存供給網・配布逸脱|固定依存、外部CDNなし、生成物の完全一致、候補/通常のアーティファクトを分離。候補フラグ・未知ファイル・シンボリックリンクを負例にする|GitHub/ブラウザ/依存の侵害を排除できない。承認したコミットから再現し差分を確認|

実行IDはログの相関と誤配送対策であり、悪意ある実行コードに対する認証秘密ではありません。非同期ログを収集する期限、停止時の状態、期待結果と実際のConsoleを分けます。実行前の期待値・固定例の静止代替は残します。

### 5. ビルド・CI・公開ゲート

1. LAB-PUBLIC-02〜04: 明示的な候補ビルドコマンド（例 `build:lab-candidate`）と別ディレクトリ `dist-lab-candidate` を導入。通常 `npm run build` は引き続きdistのみ、候補フラグを環境変数から暗黙に継承しない。候補はlocalhostの別ポートでのみ配信し、通常のPagesワークフローがuploadするpath: distに混入させません。候補配信・許可リストの実装は02以降の責務です。
2. 既存 `tests/public-build.test.mjs` と `tests/browser/public.spec.mjs` の読解専用・runner非配布・CSP禁止を変更せず維持。候補の新規Node/Chromiumテストを別の試験対象として追加し、CIで両成果物を検証する。候補の生成/検証失敗は解禁の根拠にしない。候補をPages artifactとしてアップロードしない。
3. LAB-PUBLIC-05: 全34ラボの全例をID・モード・ソースハッシュ・適用可否・実測環境・理由・代替で台帳化。旧監査証拠を保存し、候補の結果を追加します。LAB-PUBLIC-06: 36講・28REFとのリンク、直接実行導線、未承認例の読解への遷移、模試非実行を確認します。
4. LAB-PUBLIC-07: 実装担当と独立したレビューで上記脅威表の各行にテストID・実測結果・残余リスク・判断を対応。Chromium必須、WebKit補助の実測（未対応なら明示し、その環境は解禁対象外）、明暗・360/1280px・キーボード・公開サブパスを確認。候補の実際のポリシー、URL、配布物、資格情報不要性を点検。未解決の重大リスクが1件でもあれば該当モードは非公開。明示承認とコミット・モード/例IDの許可リストが揃うまで通常distを変更しません。
5. 解禁は07の承認済み差分を独立PRで適用し、既存読解用と候補用の選択をビルド時に固定します。URLクエリ、localStorage、開発者向けスイッチ等で本番の未承認モードを解禁できない構成にします。最初はWorkerの承認済み例だけを対象とし、固定DOMの解禁は別判定。公開後はAUDIT-RELEASEで実URL・実配布物・CSP・全導線を検証します。
6. 復旧: 重大不具合時は実行許可リストを空にする、通常のread-only renderer・frame/worker-src none・runner非配布へ戻す変更を即時PR化し、CI後にdistを再生成・再デプロイします。必要ならPagesを停止する管理者手順にエスカレーション。旧配布物・キャッシュが残る可能性を明示し、実URLを再取得して確認します。既存教材ID・進捗・読解ソースは維持し、監査証拠を消しません。

### 6. 設計レビューと出典

現行 `build.mjs`、`sandbox.js`、`model.js`、`ui.js`、`docs/playground.md`、`docs/pages.md`、`audit/security.md`、Node公開ビルド・Chromium公開/隔離/securityテスト、Pagesワークフローを照合しました。既存の公開実行禁止を維持したまま候補を別配布にする設計です。新しいCSP、独立文書、候補モードは本計画で実装・実測したものではなく、02〜07の受入条件です。

確認日: 2026-12-19。
- WHATWG HTML: https://html.spec.whatwg.org/multipage/browsers.html （sandbox flags、opaque origin）
- WHATWG HTML: https://html.spec.whatwg.org/multipage/document-sequences.html （document origin、srcdoc）
- MDN: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe （sandbox、権限・ナビゲーション）
- MDN: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy （複数CSP、Blob Workerの継承）
- MDN: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src （Workerの資源制限）
- FCG1: https://github.com/InSuns21/toukei-kentei_grade1_preparation/blob/main/textbook/volumes/dream_thater/計算系/FCG/FCG1/index.md （第5節、学習体験・残余リスクの参考）

