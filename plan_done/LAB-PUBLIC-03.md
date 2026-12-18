# LAB-PUBLIC-03 sandbox iframeによるHTML・CSS・DOM実験

状態: 完了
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

## 完了記録
- 13固定例をハッシュ照合し、個別のopaque iframe文書を生成。自由編集なし、親から例IDのみ送信。Preview、Console、初期化、画面内操作。
- Node回帰で原版改変・サイズ・CSPハッシュ・候補ファイル一覧、Chromium回帰でDOM/イベント/Canvas/SVG、隔離、通信拒否、偽メッセージ、通常成果物との分離を検証（PR CIをマージ条件とする）。
- 同期無限ループや自己ナビゲーションの完全な停止保証なし。固定例に限定し、公開承認はLAB-PUBLIC-07に留保。
