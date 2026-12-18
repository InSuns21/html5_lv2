# AUDIT-RELEASE 全UI・アクセシビリティ・公開検証

状態: 未着手
成果物: `audit/release.md`
依存: INFRA-PAGES, AUDIT-CORPUS, AUDIT-LABS, AUDIT-REF-V2, LAB-PUBLIC-07
対象: 横断/総合

完了条件: 対象全件検証、問題と修正計画、未検証明示。AGENTS.mdとplan/README.mdに従う。

チートシート全開閉・弱点復習・印刷・明暗・キーボードを確認する。

公開検証には初回Pages設定（Settings → Pages → GitHub Actions）、本番デプロイ成功、実URLでの表示・リンク・配布物の確認を含める。未実施の場合は完了にしない。INFRA-PAGESはビルド/CI/デプロイ機構の整備を担当する。

APIリファレンス全28件の個別検索・アンカー直接遷移・旧ページURL・相互リンク・明暗・スマホ・キーボードを本番でも確認する。

LAB-PUBLIC-07 のモード別解禁判定と配布許可リストを確認し、本番URLで許可例の編集・実行・停止/初期化・実ログ/描画・非対応例の表示、親教材への隔離、読解専用への復旧手順を検証する。07完了前の公開解禁は禁止。依存の正本は tasks.json とする。
