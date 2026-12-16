# DAY-05 組み込みオブジェクト・関数

状態: 実装・検証完了（2026-12-16 JST）
成果物: `content/days/05.json`
依存: INFRA-SCHEMA
対象: 2.1.1
内容: String、Number、Boolean、Math、Date、RegExp、JSON、URI、parseInt、parseFloat、isNaN、isFinite、Error、eval等

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

## 実装・検証記録
- 公式明細 2.1.1-builtins / 2.1.1-global-functions に対応する14節・14コード例。型変換、文字列、数値、Math、Date、RegExp、Object、JSON、URI、旧式escape/unescape、Error、evalを説明。
- 公式出題範囲とECMA-262 (2025) の5章・Annex Bを参照。コード期待値53行を固定し、Node.jsとChromiumで照合。タイムゾーンと乱数の依存性、evalの隔離実行制限を明記。
- 初回CI Content validation 49723845754 / Browser shell 49723845757 成功。実画面の節移動・レスポンシブ表示を確認。完了状態で実データの最終CIを実施。
