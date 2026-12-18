# REF-2.8.3 オフライン

状態: 完了候補（CI成功をマージ条件とする）
担当: ChatGPT
着手: 2026-12-19 06:12 JST
成果物: `content/reference/2.8.3.json`
依存: INFRA-SCHEMA
対象: 2.8.3

## 実装
- 公式明細4件を4節でカバー。旧マニフェスト・6状態・2メソッド・8イベント・Navigator.onLineを整理。
- 2014年HTML5仕様、廃止情報、WHATWG HTML/Fetch、Service Workersを区別。DAY-33/LAB-33へのリンク。
- 旧APIのコード2例は固定読解モデルのみ。現行Chromiumで旧APIを実行したとは扱わない。

## 検証
- Node: 明細、用語、構文、旧状態・イベントモデルの固定値。
- Chromium: 掲載4例、ローカルHTTP 200/503、オフラインエミュレーション、復帰、相互リンク、360/1280px、公開サブパス。
