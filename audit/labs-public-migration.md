# LAB-PUBLIC-05 全ラボ移行台帳

対象: LAB-02〜LAB-35（34ラボ、96例）。基準 main: 94cc05bb93f63257aa7cdbd96d36424b218e95f4。

## 全例の分類

| 旧 mode | 移行 mode | 件数 | 実行条件 |
|---|---|---:|---|
| worker | candidate-worker | 36 | 別ホストのopaque iframe内Worker、明示実行・編集可 |
| iframe | candidate-fixed-dom | 31 | 別ホストの固定HTML/CSS/JS、入力・操作可、コード編集不可 |
| local | local | 27 | 専用localhostの手順を維持 |
| device | device | 1 | 実機・明示権限が必要 |
| legacy | legacy | 1 | 旧APIの歴史説明 |
| 合計 | | 96 | 未分類0 |

従来の候補28例（Worker15、DOM13）から39例追加。教材ID・example ID・教材ソース・期待値・過去の完了証拠は変更しません。通常公開用distは引き続き読解専用であり、本台帳は公開承認ではありません。

## 例単位の機械可読台帳

リポジトリルートで `node scripts/lab-public-migration.mjs` を実行すると、全96例のID、旧/移行mode、コンテキスト、手順、各ソースの実パスとSHA-256、期待ログ・DOM/描画・条件変更、停止/初期化、根拠、従来の検証証拠、固定ピン、公開可否理由・残余リスク、回帰テストパス/プロジェクトをJSONで出力します。教材の実ファイルを唯一の情報源とし、期待値やコードを二重管理しません。ピンと実ソースの相違・欠落、未分類、重複はテストで拒否します。

## 検証と境界

- 既存ラボ別Node/Chromium回帰を維持。実行可能な20ラボの同一ブラウザテストを別originの `chromium-candidate` プロジェクトでも実行し、実ログ、入力変更、描画、停止、初期化、リンクを照合する。
- `tests/browser/lab-migration-ui.spec.mjs` は全34ラボ・96例の候補版の実行ボタン/編集可否と通常版の読解専用UIを確認。
- `tests/lab-public-migration.test.mjs` は台帳全件、実ソース、分類、ハッシュを検証。
- 通信・権限・保存・履歴・複数Window・デバッグ・実タイミング・実機・旧仕様は個別の専用手順を維持。疑似ログを実行結果としない。
- Workerの通信・子Worker制約、DOMのhash固定とsandbox、時間/ログ上限を維持。LAB-22の固定3例だけ生成メディア用 `media-src blob:` を許可し、script/worker/connectの制約は変更しない。独立した公開監査に引き継ぐ。
- 同期DOM無限ループ・全資源消費の完全な防止は保証しない。Chromium以外、実機、公開ホストでの挙動は別途確認が必要。公開承認までは通常Pagesを変更しない。

CIの実行結果は本変更のPRに紐付く実測結果を参照する。過去の監査記録（audit/labs.md）は維持する。

## 実測結果（実装head 55a2fc0d61e0383335109434d07a1c2dfd1a741b、2026-12-20）
- [Node/教材検証](https://github.com/InSuns21/html5_lv2/actions/runs/50566371921): 1,257件成功、失敗0。207計画・166教材を検証、候補67例のビルド成功。
- [Chromium](https://github.com/InSuns21/html5_lv2/actions/runs/50566371970): 通常・候補プロジェクト計537件成功、3.5分。期待ログ・DOM・描画・条件変更・初期化を実測照合。
- 最終の完了記録を含むheadも必須CI成功をマージ条件とする。WebKit・実機・公開解禁判定は07へ引き継ぐ。
