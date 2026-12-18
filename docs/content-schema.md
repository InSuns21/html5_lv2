# 教材データ契約 v1

Node.js 22以上。 `npm test` は契約の回帰テスト、`npm run validate` は計画と実教材の整合、`npm run build:index` は内部索引（.build/index.json）生成。公開用distはINFRA-PAGESで別途作る。データ検証は仕様や正答の正しさ・ブラウザの動作確認を代替しない。

共通: id（タスクID）、kind（lesson/reference/quiz/lab/cheatsheet/mock）、title、status（draft/verified）、scope（公式小項目ID配列）、prerequisites（関連教材ID配列）、sources（{id,title,url,checked}）。安定IDは文書内要素も含め全教材で一意。出典の日付はYYYY-MM-DD、HTTPS。将来の計画IDへのリンクは開発段階で許容するが公開監査では解決必須。未完成教材は索引に入らない。

|種別|パス|本文|
|---|---|---|
|lesson|content/days/NN.json|sections|
|reference|content/reference/2.x.y.json|sections|
|cheatsheet|content/cheatsheets/2.x.y.json|sections|
|quiz|content/questions/NN.json|questions（10問以上）|
|mock|content/mocks/A.json 等|questions（45問）、minutes:80|
|lab|content/labs/NN/index.json|examples、同ディレクトリの実ソース|

sections: [{id,title,blocks}]。block.type は paragraph/note（text）、list（items）、table（headers,rows）、diagram（text,alt）、code（language,code,context,任意labId）、labLink（text,labId）、cloze。blockのsourceIds・scopeDetailIdsは関連根拠を表す。

clozeはCHEAT専用: {type:"cloze",id,prompt,answer,reason,scopeDetailIds,sourceIds,relatedIds,labId?}。promptは解答と独立した文章またはコード穴埋め。answerは隠す文字列。scope-detail.json の契約は {items:[{id,scope,...}]}（INFRA-SCOPEと共通）。任意HTMLを解答として埋め込まない。

questions: {id,kind,stem,scope,sourceIds,code?,context?,testId?}。single/multiple/codeは options:[{id,text}],correct:[optionId],rationales:{optionId:理由}。shortは acceptedAnswers:[文字列],normalization:exact / trim / nfkc-trim,explanation:理由。codeは択一コード読解、複数選択コード読解はmultiple+code。任意コードを実行して採点しない。

examples: {id,mode,source:{js:"example.js"},expected:{...},context,requirements:[],reset,sourceRefs:[],test:{method,status,evidence?}}。modeはworker/iframe/local/device/legacy。test.statusはpending/passed/manual/unavailable。legacyは現代ブラウザで実行済としない。expectedは観測種別ごとのデータ（後続PLAYGROUNDで具体化）。ソースのパスはラボディレクトリ内の相対パス。

公開前に全リンク、公式明細の本文証拠、ラボの実測、問題の正答、UIとセキュリティをAUDIT計画で別途確認する。

## ローカル実行ソース
worker/iframe モードの source は js/html/css のキーのみ（worker は js のみ）。各ファイル64 KiB以内。両モードの実行コンテキストは classic script。module、別オリジン、永続ストレージ、通信、権限依存の例はローカル手順または後続の明示的な実行モードで扱う。期待結果は任意のJSONオブジェクトで、例の観測条件を説明する。ローカルプレビューには verified かつ plan_done の worker/iframe 例のソースだけを JSON テキストとして格納する。公開用ビルドは別計画で、安全監査が完了するまで自由実行を公開しない。
\n

## 短答の採点
normalization は exact（完全一致）、trim（前後空白のみ除去）、nfkc-trim（Unicode NFKC＋前後空白除去）のいずれか。大文字小文字・内部空白は全モードで区別する。コード識別子は原則 exact または trim。意味的に同等な別解は acceptedAnswers に列挙する。採点は文字列比較のみで、任意コードは実行しない。複数選択は正答集合との完全一致。模試の解答データは静的JSONに含まれるため、学習用途のUI上の非表示であり不正防止を保証する試験システムではない。

## APIリファレンス v2（移行予定、現行v1契約は基盤実装まで有効）
INFRA-REF-V2でREF専用の構造化項目（安定ID、完全修飾名、種類、別名、概要、構文、引数・戻り値、例外・制約、例、関連ID、sourceIds、scopeDetailIds等）を定義・実装する。概念・規則等には適用可能な項目だけを要求する。個別項目IDは索引・深いリンクで利用。実装時に厳密な必須/任意条件、互換形式、検証テスト、公開ビルド契約を本書に確定する。文書ID・公式小項目・出典・学習履歴を維持し、全件移行後は旧REF形式を受理しない。DAY/CHEAT等の契約は原則変更しない。
