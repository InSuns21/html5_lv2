# DAY-11 DOMツリー・要素操作

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/days/11.json`
依存: INFRA-SCHEMA
対象: 2.2.2
内容: ノード、要素、親子、属性、生成・挿入・削除、innerHTML/textContent

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- WHATWG DOM、HTML、CSSOM、公式Ver.2.5の2.2.2と照合。8節、13コード例、2図、5つの公式明細を本文で扱う。フォームはDAY-12/13へ接続。
- Nodeでは全例のclassic script構文・期待ログ件数・明細IDを検証。DOMの実行はChromiumに限定し、全例の固定期待ログ・表示コード・節遷移・360/1280px幅・公開読解UIを確認するテストを追加。
- LAB-11は別計画。手動の目視レビューは未実施。CI成功後に完了扱い。
