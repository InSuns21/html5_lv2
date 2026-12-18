# REF-2.9.2 TLS・安全なコンテキスト

状態: 完了候補（PRのCI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 05:08 JST
成果物: `content/reference/2.9.2.json`
依存: INFRA-SCHEMA
対象: 2.9.2

## 実装・検証
- 公式2.9.2の2明細を5節で照合。TLS、混在資源の分類、isSecureContextの構文・型・祖先条件・ループバック例外、APIごとの公開条件を整理。
- LAB-35へリンクし、講義とREFの同一公式範囲による相互ナビを追加（公開済みの対象だけ）。
- Nodeで明細ID、構文、文脈別の固定入力結果を検証。Chromiumで4文脈の実判定、コード原文、相互リンク、360/1280px、公開サブパスを検証する。固定ルートはTLS接続そのものの実測ではない。実TLS検証はLAB-35を参照。
- 公式試験範囲、RFC 9846、W3C Mixed Content・Secure Contexts・Web Crypto・Geolocationを2026-12-19再照合。
