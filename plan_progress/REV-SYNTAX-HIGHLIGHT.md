# REV-SYNTAX-HIGHLIGHT コードブロックの構文色分け

状態: 実装中
着手: 2026-12-18 JST（ChatGPT、ユーザー指摘）
成果物: `src/render.js` と関連する表示・ビルド・テスト
依存: INFRA-SHELL、INFRA-PAGES、INFRA-PRACTICE

Day 01のHTML（埋め込みJS/CSS含む）を起点に全教材のコード読解表示を改善。言語に応じた構文色、明暗テーマで十分なコントラスト、コード原文と空白保持、非実行・CSP維持。問題の言語情報がない場合は慎重に判定し未知形式は平文。ローカル編集textareaと出力は対象外。Node/Chromium・公開ビルドの回帰検証と実画面レビューを行う。
