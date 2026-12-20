# 教材データ契約（REF v2 / その他 v1）

Node.js 22以上。 `npm test` は契約の回帰テスト、`npm run validate` は計画と実教材の整合、`npm run build:index` は内部索引（.build/index.json）生成。公開用distはINFRA-PAGESで別途作る。データ検証は仕様や正答の正しさ・ブラウザの動作確認を代替しない。

共通: id（タスクID）、kind（lesson/reference/quiz/lab/cheatsheet/mock）、title、status（draft/verified）、scope（公式小項目ID配列）、prerequisites（関連教材ID配列）、sources（{id,title,url,checked}）。安定IDは文書内要素も含め全教材で一意。出典の日付はYYYY-MM-DD、HTTPS。将来の計画IDへのリンクは開発段階で許容するが公開監査では解決必須。未完成教材は索引に入らない。

|種別|パス|本文|
|---|---|---|
|lesson|content/days/NN.json|sections|
|reference|content/reference/2.x.y.json|v2: sections[].items、移行中のみ旧sections[].blocks|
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

## APIリファレンス v2

REFは講義本文を再掲せず、公式小項目の短い概要と個別辞書項目で構成します。共通の文書ID・scope・sourcesを保持し、`referenceVersion:2`、非空の `summary`、`sections:[{id,title,items:[...]}]` を追加します。既存節IDは移行時も残し、旧URLを同じ節へ導きます。項目IDは文書IDにハイフンを付けた接頭辞を持ち、全教材で一意です。種類別索引・個別項目のURLは例 `#ref-2.8.1/REF-2.8.1-post-message`。項目の意味が変わらない限りIDは変更しません。

### 項目の共通契約

- 必須: id, kind, name（完全修飾API名または用語）, summary（役割または定義）, aliases（文字列配列）, constraints（文字列配列）, relatedIds（非空、教材IDまたはv2項目ID）, sourceIds, scopeDetailIds（いずれも非空）。aliases/constraintsは該当なしなら空配列。
- 任意: notes（試験上の注意の文字列配列）、tags（deprecated/obsolete/legacy/supplement/environment-dependentの配列）。タグを付ける場合は制約の説明も必須。HTMLではなく平文とします。
- 種類: interface, constructor, method, property, event, concept, syntax, operator, rule, header。同一文書でkind/nameの重複は禁止します。
- 公式明細は項目単位で登録し、当該scopeに属する全明細を少なくとも1項目が覆うこと。明細IDの存在だけで内容の正確性を保証しないため、各REVで本文照合・一次資料確認を行います。

|項目種別|追加必須|適用条件|
|---|---|---|
|constructor / method|syntax, syntaxLanguage, parameters, returns, exceptions, example|parametersは引数なしなら空、exceptionsは該当なしなら空|
|property|syntax, syntaxLanguage, value, example|例外がある場合はexceptionsを追加|
|event|syntax, syntaxLanguage, event, example|eventに型・通知対象・条件を記載|
|syntax / operator / header|syntax, syntaxLanguage|構文・演算子・ヘッダーの記法|
|interface / concept / rule|追加必須なし|定義と条件を優先。必要な場合だけ構文・最小例を追加|

- syntaxを記載する場合はsyntaxLanguage（javascript、html、css等）を必ず付けます。
- parameters: [{name,type,required:boolean,description,defaultValue?}]。既定値は任意引数のみ。型や既定値は仕様の表記を保った文字列です。
- returns: {type,description}。戻り値なしなら仕様に即してundefined等を記載します。
- value: {type,description,readOnly:boolean}。event: {type,target,description}。
- exceptions: [{name,condition}]。constructor/method/property/syntax/operator/ruleにのみ適用可。呼出型以外にparameters/returnsを付けず、property/event以外にvalue/eventを付けません。
- example: {language,code,context,labId?}。短く、前提を明記し、実行環境や旧仕様の扱いを偽らない。labIdはLAB文書IDのみ。最小例は表示専用で実行されません。

### 索引・公開・互換

公開カタログはv2項目のid/name/kind/aliases/scopeDetailIdsのみを索引化し、検索はNFKC・大小文字非区別。公式小項目・明細・別名・完全修飾名から直接項目へ移動できます。本文は許可フィールドの射影を通し、ネストした引数・例外・例も射影します。従来のCSP、ラボ実行許可、公開準備状態の制限は変更しません。REFはreferenceVersion: 2が必須です。version未指定・旧形式・未知のversionは検証、公開射影、索引、画面表示で拒否します。既存の文書IDと節IDによるURLは維持します。

### 旧テストの移行

INFRA-REF-V2では既存19件の旧REF本文・回帰を変更しません。Nodeの `tests/ref-*.test.mjs`、Chromiumの `tests/browser/ref-*.spec.mjs` は旧sections[].blocksやコード数・文字列に依存します。特に `tests/ref-2.6.1.test.mjs`（WebSocket）と `tests/ref-2.8.1.test.mjs`（Worker）にはDAYとの全コード一致検査があります。各REVで当該REF固有テストを項目ごとの構文・型・例外・出典・公式明細・実際の最小例の動作へ置換し、DAY・LAB独自の回帰は維持します。REF v2の共通契約・索引・UIは `tests/reference-v2.test.mjs` と `tests/browser/reference-v2.spec.mjs` で独立検証します。合成fixtureは教材として公開しません。
