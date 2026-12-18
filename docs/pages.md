# 公開ビルドとGitHub Pages

`npm run build` は検証済み（status=verified）かつ計画完了（plan_done）の教材のみを dist に生成します。予定教材は索引上で準備中と表示し、本文は配布しません。公開用HTML/CSS/JSは明示した固定10ファイルのみ。ラボソースは許可された文字列JSON、実行用runnerやfixtureは含めません。文書の既知フィールドのみ抽出し、配布ファイルの完全一致を検査します。公開版CSPはframe/worker/objectを禁止し、外部スクリプトを許可しません。コードは表示専用。正答データは静的ファイルに含まれ、試験の不正防止機構ではありません。

## 確認

- `npm run build`：dist生成と許可リスト検査
- `npm run preview:public`： http://127.0.0.1:4174/html5_lv2/ で本番サブパスを模擬
- `npm run test:browser -- --project=chromium`：通常プレビューと公開成果物をテスト
- `npm run preview`：信頼できるコードのローカル実験（公開版とは別）

## 初回のPages設定（リポジトリ管理者）

2026-12-16時点でリポジトリはpublic、Pages機能は無効。現在の連携からPages設定の変更はできない。公開する場合は GitHub の Settings → Pages → Build and deployment → Source を GitHub Actions に設定し、Actions → Publish verified Pages artifact → Run workflow（main）を実行する。設定前に自動pushデプロイは行わない。main更新で検証済みdistを生成し、全テスト成功後に専用artifactだけをデプロイする。初回成功後のURLおよびライブ確認は未実施。AUDIT-RELEASEにて実際の公開URLと全UIを確認する。

参考: https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 公開実行候補（設計段階）
LAB-PUBLIC-02以降では候補を通常のdistと別ディレクトリ・明示コマンド・localhost別ポートに分離する予定です。通常のPages workflowはdistだけをアップロードし、LAB-PUBLIC-07の独立監査と明示承認まではread-only/CSP/runner非配布の契約を維持します。候補コマンドはLAB-PUBLIC-01では未実装です。受入条件と読解専用への復旧手順は `plan/PLAYGROUND.md` の公開実行v2設計を参照してください。

LAB-PUBLIC-02で候補コマンド `npm run build:lab-candidate` / `npm run preview:lab-candidate` を追加しました。候補は `dist-lab-candidate`、通常は `dist` です。Pages workflowのupload pathは引き続きdistのみです。候補で必要な固定別ホストと応答ヘッダーは本番に存在すると仮定しません。
