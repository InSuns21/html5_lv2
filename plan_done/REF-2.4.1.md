# REF-2.4.1 メディア要素

状態: 完了
担当: ChatGPT
着手: 2026-12-19 19:20 JST
成果物: `content/reference/2.4.1.json`
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.4.1

完了条件: AGENTS.md/DESIGN.mdのAPIリファレンスv2形式。公式明細網羅、個別項目の仕様・最小例・出典・検索/アンカー・関連リンク、Node/Chromium検証とCI成功・マージ。講義の再編集やコード完全一致を要求しない。

実装: 公式4明細・25個別項目をAPI辞書v2化。HTMLMediaElementの再生・取得・状態・イベント・MediaError・Canvas描画を網羅。WHATWG・MDN・公式範囲と照合。Nodeで明細・構文・戻り値・読取専用契約、Chromiumで最小例・ネイティブプロパティ・検索・キーボード・関連リンク・明暗/画面幅・公開アンカーを検証する。実再生、Canvas画素は既存DAY-22/LAB-22の回帰で検証する。実機・本番URLの手動確認は未実施。CI成功後マージ。
