# 隔離実行基盤（ローカルプレビューのみ）

`npm run preview` で http://127.0.0.1:4173 を開きます。検証済みラボのコードを表示し、実行は明示的なボタン操作で開始します。LAB教材そのものは各LAB計画で追加します。

- worker: JavaScriptを編集可能。毎回新しい不透明オリジンのiframe内で、classic Workerを作り、別のBlobスクリプトとして教材コードを読み込みます。同期処理後も非同期ログを一定時間収集し、2.5秒の実行上限で終了します。停止・初期化・ページ移動でもコンテキストを破棄します。
- iframe: レビュー済みの固定HTML/CSS/JSのみ。スクリプトを許可した不透明オリジンでDOMとイベントを確認します。自由DOM編集は提供しません。無限ループを確実に止められるとは主張しません。
- local/device/legacy: 実行ボタンなし。明示的な環境・手順・期待結果を表示します。module、通信、永続ストレージなどは別途適切な環境で扱います。

## 安全境界と残余リスク

教材windowで任意コードを実行せず、allow-same-origin、トップ遷移、フォーム、ポップアップを許可しないsandboxを使用します。固定bootstrapと教材コードを分離。CSPで通信・外部スクリプト・フレーム・フォーム等を制限します。Workerは隔離フレーム内のBlobとして作成し、CSPを継承します。親はevent.source、originがnullであること、ランダムな実行ID、イベント型、文字列サイズを検証します。親の履歴・機密情報を渡しません。ログはtextとして表示し、1行2048文字・100件、ソースは各64KiB以下に制限します。ログ整形は循環参照やNaN・undefined・BigIntなどに対応しますがDevToolsの完全な再現ではありません。

任意コードのメモリ消費、巨大な構造化複製、ブラウザのプロセス共有、固定DOM例の自己ナビゲーション、CSPで抑えられない経路などを完全に排除したとは主張しません。安全上の理由により実行はローカル専用とし、GitHub Pages用の公開ビルドには実行機構を含めません。公開用表示は `src/playground/read-only.js` で、コードと期待結果のみ表示します。信頼できないコードはローカルでも実行しないでください。監査範囲・残余リスクは `audit/security.md` を参照。公開成果物の検査はINFRA-PAGESで行います。

参照（2026-12-16確認）:
- https://html.spec.whatwg.org/dev/iframe-embed-object.html
- https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
- https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy

## 公開実行候補（設計段階）
LAB-PUBLIC-01で公開候補の分離設計を追加しました。現行のlocalhost制限および通常公開版の読解専用という実装・監査結論は変わりません。候補用のWorker管理文書と固定DOM文書は別ポリシーとし、親CSPを広げるのではなく固定URLの独立文書を検討します。LAB-PUBLIC-02〜07で実装・試験・独立監査を進め、承認されるまでは公開しません。詳細は `plan/PLAYGROUND.md` を参照してください。

## LAB-PUBLIC-02 候補Workerの確認

`npm run preview:lab-candidate` は候補専用 `dist-lab-candidate` を生成し、http://127.0.0.1:4175/html5_lv2/ と固定隔離文書 http://127.0.0.2:4176/worker.html をloopbackだけで配信します。異なるホストを使い、通常の `dist` や既存localhostプレビューを上書きしません。候補はLAB-02/03/09/10の15例だけをIDと固定SHA-256で許可し、原版が変わった場合は候補ビルドを失敗させます。他の例は読解専用です。編集コードは信頼できる自分のコードに限ります。子Worker生成の制限は多層防御であって完全な資源隔離ではありません。候補ランナーは固定ハッシュのbootstrap、opaque sandbox、Blob Worker、親/子の別CSP・ローカル専用HTTPヘッダーを使用します。公開ヘッダーや本番オリジンは07で独立検証し、未承認の候補は配布しません。NodeおよびChromium候補テストを追加し、通常の公開読解専用テストも保持します。

## LAB-PUBLIC-03 固定DOM候補

LAB-11/13/19/21の13例を別ホストの個別固定文書へ追加しました。候補ビルドで原版ハッシュを照合し、親は実行ID・例IDのみ送信します。子のHTML/CSS/JSは固定で、教材ページのDOMへ挿入しません。子CSPはbootstrapと固定JSのSHA-256のみをスクリプトとして許可し、Worker・外部通信・画像・フォーム等を禁止します。レビュー済みCanvas/SVGのstyle属性に限る意図でstyle-src unsafe-inlineを子に設定しています（ブラウザは個別属性まで識別しないため、固定ソースと併用する条件です）。Previewは明示実行後に表示され、画面内操作・Console・再初期化を提供します。自由HTML/CSS/JS編集は候補でも不可です。同期無限ループ・ブラウザ資源消費・自己ナビゲーションの完全な制御は保証できず、候補の固定例以外への拡大も公開も07の独立監査なしには行いません。

## LAB-PUBLIC-04 構文色分けエディタ

Prismのテキスト専用トークン表示とネイティブtextareaを重ねます。編集・選択・コピー・貼付・Tab移動はブラウザ標準のtextarea、構文色分けはaria-hiddenの非操作層が担当します。色の切替、IME変換時の平文表示、強制色、長大入力の平文フォールバックを備えます。固定DOMは読み取り専用のラベルを維持し、自由編集を許可しません。CodeMirror/Monacoの新規導入は、依存・配布・アクセシビリティの追加監査が必要になるため今回は選択しません。Chromiumの360/1280px、明暗、スクロール、入力・選択、疑似compositionイベント、コピー、実行・初期化、画面遷移を回帰確認します。物理日本語IMEとWebKitの実機検証は別途必要です。
