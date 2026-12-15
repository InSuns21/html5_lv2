# INFRA-SHELL 共通UI・索引・ナビ

状態: 実装・検証完了（2026-12-16 JST）
成果物: `src/app.js`
依存: INFRA-SCHEMA
対象: 横断/総合

完了条件: 成果物とテスト、依存・受入要件の照合。AGENTS.mdとplan/README.mdに従う。

## 成果
- src/index.html, styles.css, app.js, model.js, render.js: 共通UI・索引・安全な表示、レスポンシブ、深いリンク、明暗テーマ。
- scripts/build-preview.mjs / serve-preview.mjs: ローカル専用の明示許可リストによるプレビュー。
- Node回帰テスト、Chromium/WebKitのブラウザテストを追加。
- CI: データ検証 run 49669703077、旧3ブラウザ構成 run 49669703072 が成功。その後、ユーザー指示により必須対象をChromium/WebKitへ変更。最終差分は2エンジン構成の実装PR CIで確認。
- 実ブラウザでのDOM・操作・レイアウトの自動確認。目視評価・全WCAG監査はAUDIT-RELEASEの責務。学習履歴・問題・コード実行は後続計画。公開なし。
