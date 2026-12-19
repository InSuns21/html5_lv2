# REF-2.2.6 テスト・デバッグ

状態: 完了（CI成功・マージが条件）
担当: ChatGPT
着手: 2026-12-19 19:08:15 JST
成果物: `content/reference/2.2.6.json`
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.2.6

完了条件: AGENTS.md/DESIGN.mdのAPIリファレンスv2形式。公式明細網羅、個別項目の仕様・最小例・出典・検索/アンカー・関連リンク、Node/Chromium検証とCI成功・マージ。講義の再編集やコード完全一致を要求しない。

## 実装・検証記録
- 公式明細2件・10メソッドを個別のAPI項目として記載。Console名前空間、JavaScript profiler、補足のtime/timeEndとブレークポイントを含む15項目。標準仕様と非標準profile/profileEnd、任意引数、戻り値、制約、最小例を区別。
- 公式範囲、WHATWG Console、MDN、Chrome DevToolsを2026-12-19照合。Nodeで公式項目・例の構文・非対応/対応ガードと開始終了対応を検証。Chromiumで実ConsoleイベントとCDP CPU profile取得、検索・アンカー・キーボード・関連講義・明暗・360/1280px・公開サブパスを回帰に追加。CI成功をマージ条件とする。
- 手動のDevTools表示、他ブラウザ・実機、実際の時間分布、Pages本番は未確認。LAB-18は引き続き専用ローカル実験。
