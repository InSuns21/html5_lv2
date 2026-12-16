# DAY-13 イベント登録・伝播・既定動作

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/days/13.json`
依存: INFRA-SCHEMA
対象: 2.2.1, 2.2.2
内容: capture/bubble、target/currentTarget、preventDefault、stopPropagation、登録/削除

完了条件: 論旨・前提・技術説明・実コード・必要な図表・一次出典・実画面レビュー。AGENTS.mdとplan/README.mdに従う。

登録・同期配送、伝播順、target/currentTarget、委譲、取り消しと伝播停止、解除、CustomEvent、フォーム送信の9節。公式2.2.1/2.2.2とDOM/HTML標準を照合し、3明細に本文を紐付け。図・比較表・独立コード10例を収録。Nodeは構文とEventTargetの共通部分3例、Chromiumは全実DOM例・公開プレビュー・幅360/1280・深いリンクの回帰を担当。LAB-13は後続計画。CI成功後に完了扱い。
