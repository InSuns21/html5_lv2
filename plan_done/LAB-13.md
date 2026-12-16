# LAB-13 イベント登録・伝播・既定動作

状態: 完了候補（2026-12-16 JST、PRのCI成功をマージ条件とする）
成果物: `content/labs/13/`
依存: INFRA-SCHEMA, INFRA-PLAYGROUND
対象: 2.2.1, 2.2.2
内容: capture/bubble、target/currentTarget、preventDefault、stopPropagation、登録/削除
実行方式: iframe
実験: 4例（伝播停止、CustomEvent取り消し、登録・解除、チェックボックス既定動作）

完了条件: 実ソース・期待結果・実行条件・初期化・実ブラウザ検証または明記した代替・隔離。AGENTS.mdとplan/README.mdに従う。

固定iframeの入力操作で条件を変えられるようにし、自由DOM編集は追加しない。実ソースHTML/JS、期待ログ・理由・代替条件を収録。Chromiumで隔離属性、実クリック、全ログ、チェック状態、再実行初期化、公開版の読解表示を検証。Nodeは構文とソース契約の確認。CI成功後に完了扱い。
