# 公式範囲台帳の使い方

2026-12-16確認: [LPI-Japanのレベル2出題範囲](https://html5exam.jp/outline/objectives_lv2.html)。

`coverage.json` は公式小項目から計画への既存割当。`scope-detail.json` は公式28小項目の説明・知識・技術要素を教材用の行動目標に整理した台帳である。技術識別子は現行の表記を用い、公式表記の誤記・旧名称はnotes、旧APIはlegacyTermsに残す。用語だけでなくobjectiveで理解すべき内容を示した。1明細に意味の近い識別子を複数含むため、1明細が1問または1穴とは限らない。

- sections: 小項目、重要度、習得目標、公式出題形式（knowledge/code/short）、必要な範囲境界。
- items: 一意な明細ID、scope、objective、terms、sourceId、予定のDAY/REF/CHEAT/QUIZ/LAB ID、旧要素、割当状態。
- notes: 公式の表記と現行APIの区別。補足APIも含むtermsは公式の完全な原文リストではなく、学習上の関連技術も含む。
- statusはallocated_not_verified。教材本文が書かれ、出典・コード・問題・穴埋めが確認されるまでは習得済みやカバー済みを意味しない。

DAY/REF/CHEATでは対応する明細IDを本文に記録する。ラボ・問題の適用は各計画の目的に従う。出題形式は公式分類であり、学習用の練習形式を制約するものではない。LABがあるという割当だけでは動作の証明にならない。AUDIT-CORPUSで全明細の実本文証拠を別途監査する。

現代仕様・旧APIの実装可否は各教材で一次仕様や互換性情報を照合する。この台帳は出題範囲を整理したものであり、現代ブラウザで全項目が実行可能という主張ではない。
