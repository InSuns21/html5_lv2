# REF-2.2.3 Window

状態: 完了候補（CI成功後マージ）
担当: ChatGPT
着手: 2026-12-19 21:06 JST
成果物: `content/reference/2.2.3.json`
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.2.3

完了条件: AGENTS.md/DESIGN.mdのAPIリファレンスv2形式。公式明細網羅、個別項目の仕様・最小例・出典・検索/アンカー・関連リンク、Node/Chromium検証とCI成功・マージ。講義の再編集やコード完全一致を要求しない。

## 実装・検証
- 公式2.2.3の7明細、39個の辞書項目（36最小例）。公式試験資料、HTML Living Standard、CSSOM View、URL Standard、MDNを2026-12-19照合。
- Nodeで公式明細、型契約、例の構文を検証。Chromiumで全最小例（ダイアログ・ポップアップ・タイマー・通信を含む）、検索、アンカー、関連講義、キーボード、明暗、レスポンシブ、公開サブパスを検証する。CI結果はPR参照。
- moveTo/resizeToは存在のみ、load/resize/scrollは合成イベントで登録動作を検証し、環境依存の実際の変化を保証しない。実機・手動目視・公開本番の個別確認は未実施。
