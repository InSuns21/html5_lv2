# LAB-PUBLIC-01 公開版の隔離実行アーキテクチャ再設計

状態: 進行中
担当: ChatGPT
着手: 2026-12-19 07:45 JST
成果物: `plan/PLAYGROUND.md`
依存: plan/tasks.json参照
対象: 公開実験基盤・既存教材横断

現状の scripts/build.mjs は read-only renderer へ差し替え、frame-src/worker-src none を設定し、public.spec.mjs は runner 非配布を検証します。audit/security.md の旧結論は改変しません。FCG1 の opaque sandbox と明示実行を参考にし、既存 src/playground/{model,sandbox,ui}.js を再利用する方針を比較してください。

- 公開候補ビルドを通常 Pages デプロイと分離。LAB-PUBLIC-07 の独立監査・承認までは既存読解専用の配布物、CSP、検証を維持します。段階公開は監査済みモードだけを許可リスト化し、無効化・読解専用へのロールバックを用意します。
- worker（純粋 JS 編集）、iframe（検証済み固定 DOM 例を優先、自由編集は残余リスクを評価）、local、device、legacy の契約と能力表を定義。公開候補の parent CSP と隔離側 CSP を別々に設計し、教材オリジンと実行オリジンの境界、同一 Pages ホスト上の別パスは別 origin でないことを明示。
- 親 DOM、履歴、localStorage、Cookie、通信・自己ナビゲーション、ポップアップ、権限、メッセージ偽造・巨大データ、CPU/メモリ枯渇、停止不能、HTML注入、依存供給網を評価。危険なモードは許可しない。任意コードの全面安全性を主張しない。
- PLAYGROUND.md、DESIGN.md、必要な AGENTS.md の将来規約とビルド/CI移行設計を整合させ、既存公開版を壊さない検証を行う。完了条件は脅威・対策・残余リスク・モード別公開判定基準・テスト対応・公開ゲート・復旧手順の文書化とレビュー。公開解禁そのものは本計画の範囲外。

AGENTS.md と plan/README.md に従い、claim PR、実装・検証・CI・必要なレビュー、マージを経て完了記録を残してください。
