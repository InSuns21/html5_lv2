# DAY-17 History API・Location

状態: 完了候補（2026-12-17 JST、PRのCI成功をマージ条件とする）
成果物: `content/days/17.json`
依存: INFRA-SCHEMA
対象: 2.2.5

## 実装・検証
- 7節、コード8例、図2点。担当4明細を網羅し、公式範囲・WHATWG HTML/URL・MDNを照合。
- Nodeで構文・URL構成要素・明細、Chromiumで表示コード、実ページ移動・置換・再読込、履歴の増分・状態保存・popstate・例外、公開版・節遷移・360/1280pxを検証する。教材本体の履歴は変更せず専用fixtureで実行。手動目視・実機は未実施。
