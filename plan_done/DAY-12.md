# DAY-12 Selectors API・フォーム

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/days/12.json`
依存: INFRA-SCHEMA
対象: 2.2.4, 2.2.2
内容: querySelector、querySelectorAll、静的/ライブコレクション、フォーム検証・送信

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 公式Ver.2.5、WHATWG DOM/HTML、CSS Selectorsを参照。8節、10コード例、2図、3明細を本文で扱う。送信実験では必ず取り消し、実通信なし。
- Nodeで構文・明細・期待ログ件数を検証。Chromiumで全例の実行、表示コード・節遷移・360/1280px幅・公開読解UIを確認する。LAB-12は別計画。手動目視レビューは未実施。CI成功後に完了扱い。
