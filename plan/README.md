# 実行計画：HTML5 Level 2 Ver.2.5

2026-12-15策定。36講（45～90分/講目安）、日数は上限でない。受験日未指定。経験者は診断から弱点優先。45問80分の模試。準備目標は未見模試2回80%以上、各分野70%以上（小分野は複数回合算）、公式合格基準とは別。有意なLv1が認定条件。

|トラック|計画数|基準|
|---|---:|---|
|DAY|36|講義・図・コード・出典|
|QUIZ|36|10問以上/講、360問以上|
|LAB|34|2例/講目安、約68例、実行条件・代替明記|
|REF|28|公式小項目別のAPI・用語辞書、各重要機能を構造化項目で網羅|
|CHEAT|28|公式小項目別の連続穴埋め・比較・コード読解・実験リンク|
|MOCK|4|45問×4=180問、各80分|
|INFRA/AUDIT|12|基盤・監査|
|合計|178|初期策定時の計画数|

現在の計画は200件（構文色改修1件＋APIリファレンス再設計21件を追加）。正本はtasks.json。

公式9分野28小項目、重み合計136。分野順の重要度: 18/42/12/5/21/11/6/13/8。模試45問の暫定配分6/14/4/2/7/4/2/4/2、各回の小項目はローテーション。固定比率の保証はない。実際の範囲・難度は監査する。

## 講義順
- 01: 診断・HTML/CSSとブラウザの前提 (診断/総合) — HTML解析、DOM、CSSセレクター、script配置、全範囲診断
- 02: 値・型・変数・特殊数値 (2.1.1 2.1.2) — プリミティブ、参照値、typeof、NaN、Infinity、null、undefined、var/let/const
- 03: 演算子・型変換・比較 (2.1.1) — 暗黙変換、等値・厳密等値、関係、論理、ビット、単項、短絡
- 04: 制御文・配列 (2.1.1) — 分岐、ループ、for/in、疎配列、length、多次元配列、例外
- 05: 組み込みオブジェクト・関数 (2.1.1) — String、Number、Boolean、Math、Date、RegExp、JSON、URI、parseInt、parseFloat、isNaN、isFinite、Error、eval等
- 06: 関数・スコープ・クロージャ (2.1.1 2.1.2) — 宣言・式、巻き上げ、TDZ、レキシカルスコープ、strict/sloppy、with、GC
- 07: オブジェクト・プロトタイプ・this (2.1.1 2.1.2) — プロパティ、継承、new、constructor、call/apply/bind、通常関数・アロー関数
- 08: ES2015以降の構文・クラス (2.1.2) — テンプレート、rest/spread、class、extends、super、let/const、アロー、分割代入・moduleは補足
- 09: Promise・非同期処理 (2.1.2 2.2.3) — Promise状態、then/catch/finally、タスク・マイクロタスク、タイマー
- 10: async/await・例外・総合読解 (2.1.2 2.1.1) — await、並行処理、失敗伝播、同期と非同期
- 11: DOMツリー・要素操作 (2.2.2) — ノード、要素、親子、属性、生成・挿入・削除、innerHTML/textContent
- 12: Selectors API・フォーム (2.2.4 2.2.2) — querySelector、querySelectorAll、静的/ライブコレクション、フォーム検証・送信
- 13: イベント登録・伝播・既定動作 (2.2.1 2.2.2) — capture/bubble、target/currentTarget、preventDefault、stopPropagation、登録/削除
- 14: ページ読み込み・入力イベント (2.2.1) — load、DOMContentLoaded、キー、マウス、タッチ、ドラッグ、フォーム、カスタム、旧イベント
- 15: Window・ダイアログ・タイマー (2.2.3) — 座標、サイズ、scroll、open/close、alert/confirm/prompt、setTimeout/setInterval、解除
- 16: ウィンドウ間通信 (2.2.3 2.9.1) — postMessage、送受信元検証、iframe、ポップアップ制限
- 17: History API・Location (2.2.5) — URL要素、assign/replace/reload、pushState/replaceState、popstate
- 18: テスト・デバッグ (2.2.6 2.2.1) — Console公式列挙メソッド、開発者ツール、ブレークポイント、プロファイル
- 19: Canvas 2D 基本描画 (2.3.1) — 座標、矩形、パス、線、塗り、色、文字、円弧
- 20: Canvas 2D 画像・変換・状態 (2.3.1) — save/restore、変換、合成、画像、ピクセル、オリジン制約
- 21: SVG・requestAnimationFrame (2.3.2 2.3.3) — SVG要素とDOM、描画方式比較、rAFとタイマー、停止、時刻差
- 22: audio/video・メディアAPI (2.4.1) — 再生、停止、時間、音量、状態、イベント、自動再生制約
- 23: Web Storage (2.5.1) — local/session、文字列化、CRUD、storageイベント、オリジン、例外
- 24: IndexedDB (2.5.2) — open、upgrade、object store、transaction、request、キー、成功・失敗
- 25: File API・Blob・FileReader (2.5.3) — File、FileList、Blob、FileReader、イベント、明示選択
- 26: ArrayBuffer・TypedArray・DataView (2.5.4) — ビュー、バイト長、エンディアン、型変換、バイナリ読取
- 27: XMLHttpRequest・HTTP (2.6.2 2.9.1) — open/send、readyState、status、responseType、イベント、失敗・中断、Fetch比較補足
- 28: WebSocket (2.6.1) — 接続状態、双方向通信、イベント、送信・終了、wss
- 29: Server-Sent Events・通信比較 (2.6.3 2.6.1 2.6.2) — EventSource、片方向、再接続、HTTP、比較
- 30: Geolocation・DeviceOrientation (2.7.1 2.7.2) — getCurrentPosition/watchPosition/clearWatch、誤差、権限、失敗、座標/角度、機器差
- 31: Web Workers (2.8.1) — メインスレッド、Worker、メッセージ、終了、DOM不可、構造化複製
- 32: 計測・可視性 (2.8.2 2.8.4 2.8.5) — performance.now、hidden/visibilityState、旧 timing、PerformanceNavigationTiming
- 33: オフライン・キャッシュ (2.8.3) — ApplicationCacheの状態・イベント・更新、navigator.onLine、現代Service Worker/Cache APIは補足
- 34: 同一オリジン・CORS (2.9.1) — scheme/host/port、要求/応答、preflight、credentials、ヘッダー、失敗
- 35: TLS・Mixed Content・Secure Contexts (2.9.2) — HTTPS、混在コンテンツ、安全なコンテキスト、API権限、開発環境差
- 36: 総合演習・模試・弱点復習 (診断/総合) — 全範囲の択一、複数選択、短答、コード読解、弱点診断

## 復習教材
フラッシュカード36計画・540枚は廃止。チートシートは9分野の索引から28小項目に移動し、ページ内で関連知識を俯瞰しながら穴埋め・比較・コード結果を思い出す。重要明細を網羅し、穴数は固定しない。個別・節・ページの開閉、弱点復習、印刷、講義・API・実験とのリンクを実装する。AUDIT-CORPUSで全28シートと公式詳細明細を照合する。

## 開発順
INFRA-SCOPEで公式の説明・知識範囲・重要技術要素・出題種別を原文から明細化。現行coverage.jsonは割当のみ。INFRA-SCHEMA → SHELL → PLAYGROUND/FIXTURES/PROGRESS/PRACTICE。DAY-03/09/13/23を代表として縦切りの講義・問題・実験を検証。スキーマ後に独立トラック並行。AUDIT-SECURITY完了前に自由コード実行を公開しない。全教材・実験・模試後、AUDIT-CORPUS、AUDIT-LABS、AUDIT-RELEASE。計画の実依存はtasks.json。claimはplan/ID.md→plan_progress、実装PRでplan_doneへ。必要な承認、CI、レビューを守る。不足はREVとして追加。

## APIリファレンス再設計（2026-12-19）
REFは講義の再編集版ではなくAPI・用語辞書とする。AGENTS.md/DESIGN.mdの新規約を正とする。
1. INFRA-REF-V2: REF専用データ契約・表示・個別検索/アンカー・旧形式互換を整備。
2. REV-REF-2.8.1: Web Workersで代表改稿・受入検証。以後の執筆基準とする。
3. 策定時の完了済み・実装中計19件は独立REV-REF-*で再作成。原計画の完了記録と文書IDは保持。未着手9件は基盤と代表改稿後に新形式で初回執筆。既存講義は原則維持。
4. AUDIT-REF-V2: 全28件の新形式・公式明細・検索・直接リンク・仕様/実例・既存リンクを検証し、旧形式互換を撤去。AUDIT-CORPUS/AUDIT-RELEASEの前提とする。
並行claimはAGENTS.mdに従う。策定中に完了したREF-2.5.3と実装中のREF-2.6.2は元計画を保持し、完了後にREVを実施する。策定中の競合で他の旧形式REFが完了した場合は独立REVを追加し依存を再調整する。計画追加は実装完了を意味しない。

## データ・検証
JSON UTF-8、安定ID、sources[{title,url,checked}]、scope、status、prerequisites。DAY sections[{id,title,blocks}]（paragraph,list,table,diagram,code,labLink,note等）、REFはINFRA-REF-V2で専用構造化契約へ移行、QUIZ questions[{id,kind,stem,code,options,correct,rationales,acceptedAnswers,scope,sourceIds,testId}]、LAB metadata+実ソース+期待値+実行モード+検証結果、CHEAT sections[{id,title,blocks}]、穴埋め{ id,answer,reason,scopeDetailIds,sourceIds,relatedIds }（固定文脈と解答を分離）、MOCKは問題スキーマ。INFRA-SCHEMAで厳密なスキーマを実装。CI: データ、ID、リンク、出典、範囲対応、コードと期待結果の一致、正答、公開許可リスト、Playwright、セキュリティ。Node.jsはビルド用で、ブラウザの意味論を置き換えない。公開対象だけdistへ。機械検証と本文の通読・実画面レビューを別々に記録。

## CI運用（2026-12-16改訂）
必須ブラウザはChromiumのみ。Node.jsの回帰・教材検証は維持する。管理Markdownのみの変更はブラウザ環境構築を省略するが、教材の完了状態を変更する差分は対象外。CI待機中に次候補の資料調査・設計を進め、claimと実装は現計画の完了後に行う。

## 公開版コード実験の再設計（2026-12-19）
既存の読解専用公開を、承認済みの隔離実行へ段階移行する。追加7計画は LAB-PUBLIC-01〜07。既存34ラボの完了記録・IDを保存し、全例と全36講・28REFの実行導線を再評価する。順序は設計→Worker→iframe→編集UI→全ラボ移行→講義/REF導線→独立再監査。APIリファレンス再設計と整合し、元の監査証拠は改変しない。通常Pagesは07の独立監査・必要承認まで読解専用。危険な例・権限や外部サーバーが必要な例は安全な代替を残す。Chromium必須CIを維持し、WebKitは補助検証。AUDIT-RELEASEは07完了後に本番デプロイ・実URLを確認する。計画登録は実装・解禁・公開完了を意味しない。
