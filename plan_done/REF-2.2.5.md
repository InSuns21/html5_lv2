# REF-2.2.5 History

状態: 完了候補（実装PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 06:38 JST
成果物: `content/reference/2.2.5.json`
依存: INFRA-SCHEMA
対象: 2.2.5

## 実装
- 公式4明細、URL構成、Locationナビゲーション、History相対移動、状態更新、popstateと例外を6節で整理。
- DAY-17の8例を再利用し、掲載ソースと実験の一致を固定。LAB-17へのリンク。

## 検証
- Node: 明細、用語、コード構文・一致、URL解析結果。
- Chromium: 専用fixtureで移動・置換・再読み込み・履歴状態・例外、リンク、360/1280px、公開サブパス。
- 手動目視・他ブラウザの検証は今回未実施。
