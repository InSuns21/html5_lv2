# REF-2.9.1 同一オリジン・CORS

状態: 完了（CI成功・マージが条件）
担当: ChatGPT
着手: 2026-12-19 18:34:55 JST
成果物: `content/reference/2.9.1.json`
依存: INFRA-SCHEMA, INFRA-REF-V2, REV-REF-2.8.1
対象: 2.9.1

完了条件: AGENTS.md/DESIGN.mdのAPIリファレンスv2形式。公式明細網羅、個別項目の仕様・最小例・出典・検索/アンカー・関連リンク、Node/Chromium検証とCI成功・マージ。講義の再編集やコード完全一致を要求しない。


## 実装・検証記録
- 公式4明細を25辞書項目に整理。オリジン、要求/応答ヘッダー、事前確認、認証情報、例外・応答公開の制約、最小例・DAY-34/LAB-34/CHEAT-2.9.1を相互参照。
- 公式出題範囲、WHATWG URL/HTML/Fetch/XHR、MDN、DAY-34・QUIZ-34・LAB-34・CHEAT-2.9.1を照合し通読。Node契約・構文・API実測、Chromiumの個別検索・キーボード・明暗・360/1280px・公開パス、2オリジンで事前確認・応答公開・認証情報・opaqueを検証。CI成功をマージ条件とする。
- 手動実機/全画面目視・Pages本番は未確認。Cookieの実送信やTLS認証情報は実験対象外。通常の公開実行制限は維持。
