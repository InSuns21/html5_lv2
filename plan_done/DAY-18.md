# DAY-18 テスト・デバッグ

状態: 完了（実装・CI成功を条件にマージ）
成果物: `content/days/18.json`
依存: INFRA-SCHEMA
対象: 2.2.6, 2.2.1

公式列挙Consoleメソッド、DOM/イベント診断、ブレークポイント、非標準profile/profileEndと現行Performanceの違いを収録。6コード例・一次仕様/公式開発者文書を収録。
検証: `tests/day-18.test.mjs`（構文・範囲・計算）、`tests/browser/day-18.spec.mjs`（実Chromium Console/CDP・DOMイベント・表示と公開ビルド・360/1280px）。開発者ツールの手動UI操作と実機目視レビューは未実施。プロファイル記録の取得や具体的な時間値は保証しない。
