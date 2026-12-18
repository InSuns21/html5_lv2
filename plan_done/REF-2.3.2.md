# REF-2.3.2 SVG

状態: 完了候補（CI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 06:01 JST
成果物: `content/reference/2.3.2.json`
依存: INFRA-SCHEMA
対象: 2.3.2

## 実装
- 公式明細2件（SVG / Canvas比較）を4節でカバー。XML、基本図形、名前空間、DOMイベント、座標変換、Canvasとの描画差を整理。
- 公式範囲、W3C SVG 2、WHATWG HTML、MDNを照合。DAY-21/LAB-21へリンク。
- 掲載コード3例を実ブラウザで実行して値を確認する。合成クリックは実際のヒットテストとは区別する。

## 検証
- Node: 明細、用語、構文、ラボ関連。
- Chromium: 実DOM、座標、画素値、相互リンク、360/1280px、公開サブパス。
