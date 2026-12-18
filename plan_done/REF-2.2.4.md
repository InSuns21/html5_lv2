# REF-2.2.4 Selectors

状態: 完了候補（PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:31 JST
成果物: `content/reference/2.2.4.json`
依存: INFRA-SCHEMA
対象: 2.2.4

## 実装・検証
- 公式2明細を4節で網羅。querySelector/querySelectorAll の契約、構文、起点と結果順、静的NodeList、取得後の変更・追加・削除、SyntaxErrorとCSS.escapeを説明。
- DAY-12とLAB-12へ連携。独立文書または未挿入の要素を使い、学習ページのDOMを変更しない。
- Nodeで明細ID、実験リンク、3例の構文を確認。DOMの意味論は代替モックでなくChromium実APIで検証する。コード原文、相互リンク、360/1280px、公開サブパスも確認。
- 2026-12-19に公式範囲、WHATWG DOM（W3Cからの転送先）、Selectors Level 4、MDNを再照合。
