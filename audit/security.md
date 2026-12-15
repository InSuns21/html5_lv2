# 実行環境の脅威監査（2026-12-16）

対象: playground、ローカルfixture、preview配信、公開用読解表示。学習履歴はブラウザ内データであり、秘密情報を保存する用途ではない。監査対象はリポジトリの実装と合成fixtureのみ。

| 脅威 | 対策・検証根拠 | 残余リスク・判断 |
|---|---|---|
| 教材から親DOM・履歴へのアクセス | opaque sandbox（allow-scriptsのみ）、親データを送らない。playground.specの実フレームで親localStorageアクセス拒否、合成履歴不変を検証 | ブラウザの隔離機構の欠陥までは保証しない |
| 通信・外部リソース | CSP connect-src none等、Worker fetch拒否と固定DOM画像要求拒否を実ブラウザで検証 | iframe自己ナビゲーション等の全経路を保証しない |
| 偽造メッセージ | 親でsource・origin・実行ID・型・長さを検査、受信側でも送信元・キー・サイズを確認。model単体テスト | 実行コード自身の出力は信用しない。メッセージ配送前の巨大な構造化複製は防げない |
| 資源枯渇 | Worker終了、時間・ログ上限、停止・初期化・ページ移動のブラウザ回帰、UTF-8ソースサイズ検査 | メモリ・CPU・子Worker等の完全な上限はない。固定DOMの無限ループ停止も保証しない |
| HTML注入 | 親ログ・公開コード表示はtextとして描画、実ブラウザで画像/iframe非生成を検証 | 固定DOM例のHTML解釈は隔離内のみ。公開版は解釈しない |
| ローカル配信の意図しない公開 | loopback bind、Host・method・realpath境界・拡張子検査。security.spec、fixturesの単体・ブラウザ回帰 | ローカルOS・ブラウザやプロキシ設定の安全性までは保証しない |
| fixture外部濫用 | 2つのloopback origin、限定された経路・Origin・Host・接続/サイズ制限 | 公開サービスとして運用しない |
| 公開版の実行 | 専用read-only renderer（runnerへの依存なし）、コードを文字列として表示、実行ボタンなし | INFRA-PAGESで配布物のallowlistとrunner非同梱を検証する |

## 結論と公開条件

ローカルで信頼できるコードを学習者の明示操作により実行する場合に限って既存runnerを使用する。自由実行の公開は承認しない。固定DOM例も含め公開サイトでは読解・期待結果の表示に限定する。公開ビルドはread-only rendererをplayground/ui.jsとして配置し、sandbox.js、ローカル実行用UI、fixture、未検証教材、リポジトリメタデータを同梱しない。ソースの掲載は検証済み教材の許可された文字列データのみ。公開物の実測はINFRA-PAGES、公開後の確認はAUDIT-RELEASEの責務。

## 検証

Node回帰（playground-model、fixtures、schema等）、Chromium回帰（playground、fixtures、security等）の全成功を本PRのマージ条件とする。WebKit/Firefox、端末固有API、ブラウザゼロデイ、OSレベルの資源隔離は未検証。全任意コードの安全性を証明したとは扱わない。

修正: UTF-8バイト上限、メッセージのown key、preview Host/realpath、公開用読解renderer、合成履歴・通信・表示回帰。残余リスクを閉じるための公開実行禁止は将来の独立した再監査なしに解除しない。
