# HTML5プロフェッショナル認定試験 レベル2 学習サイト

**公開サイト： [HTML5プロフェッショナル認定試験 レベル2 学習サイト](https://insuns21.github.io/html5_lv2/)**

Ver.2.5の合格を目指す非公式・日本語の独立教材。JavaScriptとブラウザAPIを中心に、知識・コード読解・記述・実ブラウザ実験を統合。HTML/CSSは必要な前提。復習教材は穴埋め式チートシートに統一する（フラッシュカードなし）。

**[公開学習サイト（Day 01から学習を始める）](https://insuns21.github.io/html5_lv2/#day-01)**

- [開発・学習計画](plan/README.md)
- [計画台帳](plan/tasks.json)（178件、実施状況はplan / plan_progress / plan_done）
- [公式範囲対応表](plan/coverage.json)
- [公式範囲の詳細台帳](plan/scope-detail.json)・[利用方法](docs/scope-detail.md)
- [教材データ契約](docs/content-schema.md)
- [サイトデザイン](DESIGN.md)
- [執筆・並行開発規約](AGENTS.md)
- [実行環境設計](plan/PLAYGROUND.md)
- [参考資料](REFERENCES.md)

2026-12-16: 教材データ契約、検証CI、公式範囲台帳を実装。共通サイトUIとローカルプレビューも実装。隔離実行UI（ローカルのみ）とDAY-03も実装。問題UI・学習履歴・チートシート・模試、セキュリティ監査および公開用ビルドを実装。Pagesの初回設定とライブ公開は未実施。受験日未指定。日数は上限ではない。公式範囲と実教材を照合してから完成判定。
ローカルで画面を確認するには Node.js 22以上で `npm run preview` を実行し、http://127.0.0.1:4173 を開いてください。[共通UIの確認手順](docs/shell.md)

通信・CORS・WebSocket・SSEのローカル実験は `npm install` の後 `npm run fixtures` で起動します。[通信実験の手順](fixtures/README.md)

公開版の確認は `npm run preview:public`、公開成果物・初回Pages設定は [公開手順](docs/pages.md) を参照。公開版の実験は読解専用です。
