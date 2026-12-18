# LAB-PUBLIC-01 公開版の隔離実行アーキテクチャ再設計

状態: 完了（設計・実装PRのCIおよびマージを条件とする）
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

## 成果・検証
- claim: #284（マージ済み）。
- plan/PLAYGROUND.md にモード能力、親/隔離CSP、固定文書案、脅威表・残余リスク、候補配布・独立監査・復旧手順を記載。DESIGN.md、AGENTS.md、docs/pages.md、docs/playground.md と整合。
- 現行コード・旧監査・実測証拠は変更しない。通常公開版の読解専用とrunner非配布を維持。新CSP等は後続計画で実測する。
- WHATWG/MDN、FCG1第5節と既存ソース/テストを照合し、設計レビューを実施。既存のNode・Chromium回帰はPRのCIで確認する（実行結果はCIを参照）。
- 次: LAB-PUBLIC-02。公開解禁はLAB-PUBLIC-07まで不可。
