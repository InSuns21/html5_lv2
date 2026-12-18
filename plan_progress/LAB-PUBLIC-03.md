# LAB-PUBLIC-03 sandbox iframeによるHTML・CSS・DOM実験

状態: 進行中
担当: ChatGPT
着手: 2026-12-19 08:03 JST
成果物: `src/playground/ui.js`
依存: plan/tasks.json参照
対象: 公開実験基盤・既存教材横断

HTML/CSS/JS・DOM・イベント・Canvas/SVG の実際の表示と操作を公開候補で可能にします。FCG1 と同じく sandbox=allow-scripts の opaque origin を基本とし、allow-same-origin・top-navigation・popups・forms 等を安易に追加しません。親には検証済みメッセージのみ渡します。

- 最初に検証済み固定ソースを明示実行し、Preview と Console を提供。HTML/CSS/JS の自由編集は、教材 origin からの隔離・通信・自己ナビゲーション・資源枯渇を実測し、許可基準に達する場合のみ候補化。iframe の同期無限ループをタイマーで必ず止められるとは扱わない。満たせなければ固定例・ローカル手順・限定パラメータ編集へフォールバック。
- 例：LAB-11/13/19/21。DOM・イベント・Canvas 実挙動、再実行時の初期化、親へのアクセス拒否、ネットワーク制限、偽メッセージ、HTML注入、サイズ上限を確認。DOM を必要とする例を Worker に置き換えない。
- 既存公開 dist の読解専用契約を維持し、候補でのみ実行。完了条件は対応モード別の実測結果と残余リスクを文書化し、Node/Chromium 回帰が成功すること。

AGENTS.md と plan/README.md に従い、claim PR、実装・検証・CI・必要なレビュー、マージを経て完了記録を残してください。
