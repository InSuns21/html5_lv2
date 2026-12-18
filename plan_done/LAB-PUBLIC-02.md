# LAB-PUBLIC-02 Web Workerによる公開候補コード編集・実行

状態: 完了（実装PRのCI成功・マージを条件とする）
担当: ChatGPT
着手: 2026-12-19 07:52 JST
成果物: `src/playground/sandbox.js`
依存: plan/tasks.json参照
対象: 公開実験基盤・既存教材横断

純粋 JavaScript（値・演算子・関数・クラス・Promise 等）を対象に、公開候補で編集・明示実行・停止・初期化・コピーを提供します。既存 Worker runner と Blob bootstrap を再利用し、教材と同一 origin の Worker や親 window で任意コードを評価しません。

- 実行ごとに隔離コンテキストを新規生成。送受信元、opaque origin、実行ID、メッセージ形式・サイズ、ソース/ログ/時間上限を検査。console、例外、未処理 rejection をテキスト表示。外部通信と親履歴へのアクセスを制限し、子Worker等の資源消費も検討。
- 無限ループの terminate、停止・初期化・再実行・ページ移動、実行順序、入力保持と初期値復元、エラー表示、期待結果との区別を検証。モックではなく本物の Worker を使う回帰を追加。
- 公開候補の allowlist と CSP を必要最小限に設定。通常 dist と Pages は読解専用のまま維持。完了条件は代表 LAB-02/03/09/10 の編集変更が実結果に反映され、通信・親データ保護・停止回帰が Node/Chromium で成功すること。

AGENTS.md と plan/README.md に従い、claim PR、実装・検証・CI・必要なレビュー、マージを経て完了記録を残してください。

## 成果・検証
- claim: #286（マージ済み）。
- 代表4ラボ15例のSHA-256固定許可リスト、別配布・別loopbackホストの固定Worker管理文書、opaque sandbox、実行ID・型・サイズ・時間・ログ制限、編集/停止/初期化/再実行/ページ遷移、非承認例の読解専用を実装。
- 既存Worker bootstrap/UIを抽出し再利用、通常公開ビルドの許可リスト/CSP/runner非配布を保持。候補ビルドとNode/Chromium回帰を追加。
- CIで実測結果を確認する。WebKit、本番オリジン・本番ヘッダー、固定DOM例、全ラボ移行、独立監査は未完了。公開解禁はしない。
- 次: LAB-PUBLIC-03。
