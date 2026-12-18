# 全実験の実ブラウザ・代替検証監査（2026-12-19）

## 対象・根拠

- 対象は plan/tasks.json のLAB-02〜35、34計画96例（worker 36、iframe 31、local 27、device 1、legacy 1）。すべてplan_doneにあり、教材statusはverified。各例のsource・context・requirements・reset・expected・sourceRefs・testを確認対象とし、全34計画に固有のNode回帰とChromium回帰があることを照合しました。
- 基準コミット: LAB-35実装マージ `0d2517adf2d9f89e51432399c778e448c29d0722`、同じ教材を含む監査claim後main `a0a0d7febeb807943f4b28b3f69d3a18e15dce4c`。
- 最新の教材変更PR #237 最終CI: [Content validation #50367629408](https://github.com/InSuns21/html5_lv2/actions/runs/50367629408) Node 788/788・validate・build:index・build成功（106教材、155公開ファイル）、[Browser shell #50367629407](https://github.com/InSuns21/html5_lv2/actions/runs/50367629407) Chromium 228/228成功。これらは全回帰スイートの件数であり、ラボ単独の件数ではありません。PRの初回CIも成功しています。従来の各例のtest.evidenceは改変せず、この監査で統一の回帰証拠を補います。
- 各LABのメタデータと固有のテストソースの存在・テスト題名を照合し、上記CIの全件成功と公開ビルドのallowlistを確認しました。監査自体の実装PRでは追加した網羅性回帰も実行し、CI成功をマージ条件とします。全ソースの独立した再実装・全ブラウザや実機での再実験を行ったわけではありません。

## 計画別検証台帳

各行に対応するファイル: `content/labs/NN/index.json`、`tests/lab-NN.test.mjs`、`tests/browser/lab-NN.spec.mjs`。固定例の期待値を実測と比較します。公開版は読解表示のみとする監査済み方針を維持します。

| LAB | モードと例数 | 固有の回帰で確認する範囲 |
|---|---|---|
| LAB-02 | worker 4 | 型、参照、特殊数値、束縛。固定ログ・編集結果・公開読解 |
| LAB-03 | worker 3 | 型変換、短絡、ビット演算の実Workerログ |
| LAB-04 | worker 3 | 制御、疎配列、入れ子の例外、編集・初期化 |
| LAB-05 | worker 4 | 型変換、正規表現、日時/JSON、URI、編集・初期化 |
| LAB-06 | worker 3 | 巻き上げ、クロージャ、strictでのwith拒否 |
| LAB-07 | worker 3 | プロトタイプ、コンストラクタ、this |
| LAB-08 | worker 4 | 束縛、spread、アロー、クラス |
| LAB-09 | worker 4 | Promise、連鎖、実行順、タイマー |
| LAB-10 | worker 4 | await、例外、並行、Promise.all |
| LAB-11 | iframe 3 | DOMツリー、挿入/削除、テキスト/マークアップ |
| LAB-12 | iframe 3 | セレクター、静的/ライブ集合、フォーム制約 |
| LAB-13 | iframe 4 | 伝播、取消、登録、チェックボックス既定動作 |
| LAB-14 | iframe 4 | キー入力、マウス、ドラッグ、合成wheel/touch/custom |
| LAB-15 | iframe 2 / local 1 | 座標、scroll、タイマー、実ダイアログ・ポップアップ |
| LAB-16 | local 2 | 別オリジンフレーム・ポップアップ、受信検証 |
| LAB-17 | local 2 | History、Location、例外、遷移 |
| LAB-18 | local 2 | Console、実デバッガ停止、ローカル値、CPUプロファイル |
| LAB-19 | iframe 3 | Canvas矩形、パス、円弧、文字、ピクセル |
| LAB-20 | iframe 4 | 状態、変換、合成、ImageData |
| LAB-21 | iframe 3 | SVG DOM/座標、フレーム時刻、取消 |
| LAB-22 | iframe 3 | audio/videoの実再生、停止、エラー、フレーム |
| LAB-23 | local 2 | 実Storage CRUD・イベント・寿命 |
| LAB-24 | local 2 | IndexedDB rollback、versionchange、blocked、削除 |
| LAB-25 | iframe 2 | FileList、FileReader形式、競合・中断 |
| LAB-26 | worker 4 | ArrayBuffer、ビュー、エンディアン、型変換、Blob |
| LAB-27 | local 2 | XHR状態、HTTP 404、送受信量、CORS |
| LAB-28 | local 2 | 実WebSocket接続・拒否、バイナリ、終了 |
| LAB-29 | local 2 | SSE形式、再接続、Last-Event-ID、204、MIME |
| LAB-30 | local 1 / device 1 | 位置APIの合成座標・解除、合成方向/動きイベント。実機未検証 |
| LAB-31 | local 2 | 実Worker環境、終了、ErrorEvent、構造化複製・転送 |
| LAB-32 | local 2 | 実時計、可視性APIとハンドラー、Navigation/Resource Timing |
| LAB-33 | legacy 1 / local 1 | 旧AppCache固定読解（実API不可）、実HTTP、オフラインエミュレーション、Cache API |
| LAB-34 | local 2 | 実preflight順序・拒否、公開ヘッダー、credentials条件 |
| LAB-35 | local 2 | Nodeの実TLS・証明書、Chromium文脈・混在拒否・合成位置権限 |

## 検証済みと代替・未検証の境界

- メタデータ上のpassedは95例、unavailableはLAB-33-legacyの1例です。passedは記載された条件・手順の合格であり、全端末・全OS・全ブラウザでの動作を意味しません。
- LAB-14: 合成touch/wheel/custom/一部dragの通知と実キーボード/マウスを区別します。物理タッチデバイスの全ジェスチャーは未検証です。
- LAB-22: 固定合成メディアのChromium実再生。全コーデック、実デバイスの出力、すべての自動再生ポリシーは未検証です。
- LAB-30: ブラウザの位置エミュレーションと合成DeviceOrientation/DeviceMotionを検証。GPS、物理センサー、実端末許可ダイアログ、許可拒否時の全OS挙動は未検証です。学習時は専用環境と明示操作が必要です。
- LAB-32: 実時間・実Navigation/Resource Timingの値と、可視状態ハンドラーの回帰。OSのバックグラウンド制御・タイマー間引きや実タブ切替の全ケースは未検証です。
- LAB-33: 廃止AppCacheは実行不可。旧仕様の固定モデルと現行ChromiumのAPI非公開を検証し、現行接続状態・HTTP・Cache APIは実動作（オフライン状態はブラウザのエミュレーション）。物理ネットワーク切断の全条件は未検証です。
- LAB-35: 実TLSはループバック上でNodeの証明書検証付き接続。予約済み.testへのPlaywright固定応答はChromiumの文脈判定を実測するためのもので、実TLSの代替ではありません。通常のWebサイト・実端末権限や本番証明書は対象外です。
- Firefox・WebKitはAGENTS.mdに基づき必須自動回帰対象外。任意の無限ループやメモリ枯渇、ブラウザゼロデイ、OS隔離、外部のネットワーク・認証サービス・機器は対象外です。

## 問題・修正計画

1. 旧LABのtest.evidenceには実行IDの記載粒度に差があるため、この監査で現行全回帰のCIへのリンクを統一して補い、過去の根拠は上書きしません。今後も回帰成功のみに基づいて完了状態とします。
2. 実機・他ブラウザ・実ネットワークでの差は上記の未検証事項として残します。必要になった場合は独立REVとして対象ブラウザ/端末、入力・許可状態、期待値、実測ログ、初期化、公開境界を設定し、既存のpassedを他条件に拡張しません。
3. 監査時点の回帰に失敗はありません。公開版に実行を追加する場合はAUDIT-SECURITYの残余リスクを解消する独立再監査を必要とし、現状の許可リスト・読解専用を維持します。全UI・公開環境の最終確認はAUDIT-RELEASEに引き継ぎます。

## 監査回帰

`tests/lab-audit.test.mjs` で計画数・例数・モード・検証状態、各例の実ソースと期待値、固有テストの存在、例外（LAB-33の旧API実行不可、LAB-30の代替記載）を照合します。これは実ブラウザ検証を置き換えず、既存回帰との対応関係を監視するものです。
