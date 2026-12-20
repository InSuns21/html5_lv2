# AUDIT-CORPUS — 教材横断監査

監査日: 2026-12-20 JST。対象: [公式 Ver.2.5](https://html5exam.jp/outline/objectives_lv2.html) の28小分類・115明細（配点重み計136）。基準コミット: a6ad366a8b5a09c5f9de83540956c62fe495cb43。

## 検証方法と結果

- 36講義（DAY-01/36は導入・総合演習）、36日別問題、28 REF、28チートシート、34 LAB、4模試の実データを棚卸し。既存の個別計画の仕様照合・採点・動作検証の記録も併用する。
- 講義、REF、チートシートは別々に、明細IDを持つ実本文/穴埋め/辞書項目から用語を検索する。教材間の重複で不足を補わない。講義は当該明細を担当する複数日を合算する。IDや出典リンクだけは本文証拠にしない。表記揺れは明示的な同義表記のみ許容する。
- REFは [reference-v2.md](reference-v2.md) と全項目の回帰テストを併用。出典・関連教材リンク・公開データの整合は既存スキーマおよびREF回帰で検証する。
- 日別問題は設問・正答・解説・コードの実データと既存の個別検証を確認。各明細に割り当てた問題集の小分類を確認する。模試は4組180問・80分ずつ、全組合算で28分類を対象とする。各明細を直接問う問題が必ずあるという保証とは区別する。
- 発見事項: 講義の用語名、完全修飾API名、イベント型・ハンドラー、現行Navigation Timing、CORS用語が一部不明瞭だった。DAY-03/04/07/08/14/16/27/32/34およびCHEAT-2.1.1/2.1.2を改訂。日本語訳（CSSセレクター、リフレッシュレート、オリジン、ビッグエンディアン、構造化複製）を明示的な同義表記として扱う。

## 明細別対応台帳

以下は実データの照合対象。回帰テスト tests/corpus-audit.test.mjs が各行の講義・REF・チートシート本文と問題集の分類を独立に検査する。

| 明細 | 講義 | REF | チートシート | 問題集 |
| --- | --- | --- | --- | --- |
| 2.1.1-values | DAY-02 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-02 |
| 2.1.1-special | DAY-02 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-02 |
| 2.1.1-arithmetic | DAY-03 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-03 |
| 2.1.1-control | DAY-04, DAY-10 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-04, QUIZ-10 |
| 2.1.1-array | DAY-04 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-04 |
| 2.1.1-builtins | DAY-05 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-05 |
| 2.1.1-global-functions | DAY-05 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-05 |
| 2.1.1-function | DAY-06 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-06 |
| 2.1.1-scope | DAY-06 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-06 |
| 2.1.1-strict | DAY-06 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-06 |
| 2.1.1-prototype | DAY-07 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-07 |
| 2.1.1-receiver | DAY-07 | REF-2.1.1 | CHEAT-2.1.1 | QUIZ-07 |
| 2.1.2-bindings | DAY-02, DAY-06, DAY-08 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-02, QUIZ-06, QUIZ-08 |
| 2.1.2-arrow | DAY-07, DAY-08 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-07, QUIZ-08 |
| 2.1.2-rest-spread | DAY-08 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-08 |
| 2.1.2-classes | DAY-07, DAY-08 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-07, QUIZ-08 |
| 2.1.2-template | DAY-08 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-08 |
| 2.1.2-promise | DAY-09, DAY-10 | REF-2.1.2 | CHEAT-2.1.2 | QUIZ-09, QUIZ-10 |
| 2.2.1-load-order | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-registration | DAY-13 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-13 |
| 2.2.1-propagation | DAY-13 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-13 |
| 2.2.1-form | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-keyboard | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-mouse | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-drag | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-touch | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.1-rotation | DAY-14 | REF-2.2.1 | CHEAT-2.2.1 | QUIZ-14 |
| 2.2.2-tree | DAY-11 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-11 |
| 2.2.2-visibility | DAY-11 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-11 |
| 2.2.2-content | DAY-11 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-11 |
| 2.2.2-mutation | DAY-11 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-11 |
| 2.2.2-attributes | DAY-11 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-11 |
| 2.2.2-forms | DAY-12, DAY-13 | REF-2.2.2 | CHEAT-2.2.2 | QUIZ-12, QUIZ-13 |
| 2.2.3-window | DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-15 |
| 2.2.3-geometry | DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-15 |
| 2.2.3-dialogs | DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-15 |
| 2.2.3-navigation | DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-15 |
| 2.2.3-messaging | DAY-16 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-16 |
| 2.2.3-timers | DAY-09, DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-09, QUIZ-15 |
| 2.2.3-events | DAY-15 | REF-2.2.3 | CHEAT-2.2.3 | QUIZ-15 |
| 2.2.4-selectors | DAY-12 | REF-2.2.4 | CHEAT-2.2.4 | QUIZ-12 |
| 2.2.4-results | DAY-12 | REF-2.2.4 | CHEAT-2.2.4 | QUIZ-12 |
| 2.2.5-history | DAY-17 | REF-2.2.5 | CHEAT-2.2.5 | QUIZ-17 |
| 2.2.5-state | DAY-17 | REF-2.2.5 | CHEAT-2.2.5 | QUIZ-17 |
| 2.2.5-location-parts | DAY-17 | REF-2.2.5 | CHEAT-2.2.5 | QUIZ-17 |
| 2.2.5-location-nav | DAY-17 | REF-2.2.5 | CHEAT-2.2.5 | QUIZ-17 |
| 2.2.6-console | DAY-18 | REF-2.2.6 | CHEAT-2.2.6 | QUIZ-18 |
| 2.2.6-profiling | DAY-18 | REF-2.2.6 | CHEAT-2.2.6 | QUIZ-18 |
| 2.3.1-context | DAY-19, DAY-20 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-19, QUIZ-20 |
| 2.3.1-paths | DAY-19 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-19 |
| 2.3.1-rectangles | DAY-19 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-19 |
| 2.3.1-curves | DAY-19 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-19 |
| 2.3.1-text | DAY-19 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-19 |
| 2.3.1-state | DAY-20 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-20 |
| 2.3.1-transform | DAY-20 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-20 |
| 2.3.1-composite | DAY-20 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-20 |
| 2.3.1-pixels | DAY-20 | REF-2.3.1 | CHEAT-2.3.1 | QUIZ-20 |
| 2.3.2-svg | DAY-21 | REF-2.3.2 | CHEAT-2.3.2 | QUIZ-21 |
| 2.3.2-compare | DAY-21 | REF-2.3.2 | CHEAT-2.3.2 | QUIZ-21 |
| 2.3.3-frame | DAY-21 | REF-2.3.3 | CHEAT-2.3.3 | QUIZ-21 |
| 2.3.3-cancel | DAY-21 | REF-2.3.3 | CHEAT-2.3.3 | QUIZ-21 |
| 2.4.1-playback | DAY-22 | REF-2.4.1 | CHEAT-2.4.1 | QUIZ-22 |
| 2.4.1-loading | DAY-22 | REF-2.4.1 | CHEAT-2.4.1 | QUIZ-22 |
| 2.4.1-events | DAY-22 | REF-2.4.1 | CHEAT-2.4.1 | QUIZ-22 |
| 2.4.1-video-canvas | DAY-22 | REF-2.4.1 | CHEAT-2.4.1 | QUIZ-22 |
| 2.5.1-lifetime | DAY-23 | REF-2.5.1 | CHEAT-2.5.1 | QUIZ-23 |
| 2.5.1-crud | DAY-23 | REF-2.5.1 | CHEAT-2.5.1 | QUIZ-23 |
| 2.5.1-events | DAY-23 | REF-2.5.1 | CHEAT-2.5.1 | QUIZ-23 |
| 2.5.1-security | DAY-23 | REF-2.5.1 | CHEAT-2.5.1 | QUIZ-23 |
| 2.5.2-compare | DAY-24 | REF-2.5.2 | CHEAT-2.5.2 | QUIZ-24 |
| 2.5.2-factory | DAY-24 | REF-2.5.2 | CHEAT-2.5.2 | QUIZ-24 |
| 2.5.2-request | DAY-24 | REF-2.5.2 | CHEAT-2.5.2 | QUIZ-24 |
| 2.5.2-database | DAY-24 | REF-2.5.2 | CHEAT-2.5.2 | QUIZ-24 |
| 2.5.2-records | DAY-24 | REF-2.5.2 | CHEAT-2.5.2 | QUIZ-24 |
| 2.5.3-selection | DAY-25 | REF-2.5.3 | CHEAT-2.5.3 | QUIZ-25 |
| 2.5.3-blob | DAY-25 | REF-2.5.3 | CHEAT-2.5.3 | QUIZ-25 |
| 2.5.3-reader | DAY-25 | REF-2.5.3 | CHEAT-2.5.3 | QUIZ-25 |
| 2.5.4-views | DAY-26 | REF-2.5.4 | CHEAT-2.5.4 | QUIZ-26 |
| 2.5.4-endian | DAY-26 | REF-2.5.4 | CHEAT-2.5.4 | QUIZ-26 |
| 2.5.4-blob-url | DAY-26 | REF-2.5.4 | CHEAT-2.5.4 | QUIZ-26 |
| 2.6.1-transport | DAY-28 | REF-2.6.1 | CHEAT-2.6.1 | QUIZ-28 |
| 2.6.1-state | DAY-28 | REF-2.6.1 | CHEAT-2.6.1 | QUIZ-28 |
| 2.6.1-events | DAY-28 | REF-2.6.1 | CHEAT-2.6.1 | QUIZ-28 |
| 2.6.2-request | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.2-state | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.2-options | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.2-response | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.2-events | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.2-cache | DAY-27 | REF-2.6.2 | CHEAT-2.6.2 | QUIZ-27 |
| 2.6.3-connection | DAY-29 | REF-2.6.3 | CHEAT-2.6.3 | QUIZ-29 |
| 2.6.3-format | DAY-29 | REF-2.6.3 | CHEAT-2.6.3 | QUIZ-29 |
| 2.7.1-request | DAY-30 | REF-2.7.1 | CHEAT-2.7.1 | QUIZ-30 |
| 2.7.1-coordinates | DAY-30 | REF-2.7.1 | CHEAT-2.7.1 | QUIZ-30 |
| 2.7.1-failure | DAY-30 | REF-2.7.1 | CHEAT-2.7.1 | QUIZ-30 |
| 2.7.2-orientation | DAY-30 | REF-2.7.2 | CHEAT-2.7.2 | QUIZ-30 |
| 2.7.2-motion | DAY-30 | REF-2.7.2 | CHEAT-2.7.2 | QUIZ-30 |
| 2.8.1-worker | DAY-31 | REF-2.8.1 | CHEAT-2.8.1 | QUIZ-31 |
| 2.8.1-messages | DAY-31 | REF-2.8.1 | CHEAT-2.8.1 | QUIZ-31 |
| 2.8.1-errors | DAY-31 | REF-2.8.1 | CHEAT-2.8.1 | QUIZ-31 |
| 2.8.2-clock | DAY-32 | REF-2.8.2 | CHEAT-2.8.2 | QUIZ-32 |
| 2.8.3-appcache | DAY-33 | REF-2.8.3 | CHEAT-2.8.3 | QUIZ-33 |
| 2.8.3-state | DAY-33 | REF-2.8.3 | CHEAT-2.8.3 | QUIZ-33 |
| 2.8.3-events | DAY-33 | REF-2.8.3 | CHEAT-2.8.3 | QUIZ-33 |
| 2.8.3-online | DAY-33 | REF-2.8.3 | CHEAT-2.8.3 | QUIZ-33 |
| 2.8.4-visibility | DAY-32 | REF-2.8.4 | CHEAT-2.8.4 | QUIZ-32 |
| 2.8.5-legacy | DAY-32 | REF-2.8.5 | CHEAT-2.8.5 | QUIZ-32 |
| 2.8.5-network | DAY-32 | REF-2.8.5 | CHEAT-2.8.5 | QUIZ-32 |
| 2.8.5-document | DAY-32 | REF-2.8.5 | CHEAT-2.8.5 | QUIZ-32 |
| 2.8.5-action-resource | DAY-32 | REF-2.8.5 | CHEAT-2.8.5 | QUIZ-32 |
| 2.9.1-origin | DAY-34 | REF-2.9.1 | CHEAT-2.9.1 | QUIZ-34 |
| 2.9.1-request | DAY-34 | REF-2.9.1 | CHEAT-2.9.1 | QUIZ-34 |
| 2.9.1-allow | DAY-34 | REF-2.9.1 | CHEAT-2.9.1 | QUIZ-34 |
| 2.9.1-expose | DAY-34 | REF-2.9.1 | CHEAT-2.9.1 | QUIZ-34 |
| 2.9.2-mixed | DAY-35 | REF-2.9.2 | CHEAT-2.9.2 | QUIZ-35 |
| 2.9.2-secure | DAY-35 | REF-2.9.2 | CHEAT-2.9.2 | QUIZ-35 |

## 未検証・残るリスク

用語照合は意味的正しさの完全証明ではない。全外部仕様の逐語再読・独立した全例の再実行・受験者による難度較正は未実施。廃止API、実機・権限・ネットワーク依存、ブラウザ差は個別計画の制約を継承する。公開環境の最終確認と実行権限は後続のLAB-PUBLIC/AUDIT-RELEASEの範囲であり、本監査では緩和しない。明細台帳のallocated_not_verifiedは割当時点の状態を示す既存スキーマの値として残し、本監査の結果は本ファイルとCIに記録する。
