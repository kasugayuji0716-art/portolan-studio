# Portolan Studio

日本語の依頼からイベントの紹介ページを作り、PC とスマホで検証し、人が承認した版を HTML として保存できる制作ツールです。春日裕次の個人開発で、団体・ツアー・料金はすべて架空です。

**[デモを開く](https://kasugayuji0716-art.github.io/portolan-studio/)**　·　[AI の提案と採用結果](https://kasugayuji0716-art.github.io/portolan-studio/#compare)　·　[部品ライブラリ](https://kasugayuji0716-art.github.io/portolan-studio/#library)　·　[実行コンソール](https://kasugayuji0716-art.github.io/portolan-studio/#console)　·　[設計図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)

サインイン、API キー、課金は不要です。公開デモはブラウザ内で動き、入力した依頼を送信しません。

| 試し方 | 何が動くか |
| --- | --- |
| 公開デモの自由入力 | 依頼に応じて TypeScript のルールが部品・順序・日時・料金などを決めます。 |
| 公開デモの「AI生成例」 | Mac の端末内 LLM で生成した [4件の記録](src/core/recordings.json) を使います。その場で推論せず、元の提案、採用結果、同じ依頼でのルール案を比較し、好きな案から編集できます。 |
| [ローカル開発版](#local-ai) | Apple Foundation Models に新しい依頼を渡し、生成から HTML 保存まで実行できます。別経路の Ollama は模擬応答で確認しています。 |

[![依頼文、テーマ、構成と灯台ツアーのプレビュー](public/screens/builder.png)](https://kasugayuji0716-art.github.io/portolan-studio/)

## まず試すこと

### AI の提案が依頼と違ったら

[灯台の生成例](https://kasugayuji0716-art.github.io/portolan-studio/#compare)を開き、完成イメージを「AI 案」と「ルールのみ」で切り替えます。AI の見出しは「親子で楽しむ灯台の旅」。ボタンの提案は「参加を申し込む」でしたが、「予約につなげたい」という依頼を優先して「ツアーを予約」に変えています。

「生成時の入力・出力を見る」で元の JSON を確認し、「この AI 案を編集」で作業を引き継げます。公開版で「デモで再生成」を押すとルール方式の新版になります。前の案は「版履歴」に残ります。

[![同じ依頼から作った AI 案とルール案の比較](public/screens/compare.png)](https://kasugayuji0716-art.github.io/portolan-studio/#compare)

### 自分で作る

1. **依頼を変える。** [ビルダー](https://kasugayuji0716-art.github.io/portolan-studio/)の「サンプル」で「木立珈琲舎」を選び、「構成を生成」を押します。焙煎体験の参加料金 3,500 円や FAQ が反映されます。スマホでは「依頼・編集」から始めます。
2. **部品を選ぶ。** ライブラリで「当日の流れ」を検索し、「試す」で確認して追加します。部品を編集すると、入力した内容がプレビューに反映されます。「変更を反映」で新版に確定します。
3. **両画面を検証する。** PC とスマホで表示を切り替え、「レイアウトを検証」を押します。1,200 px と 390 px の各幅で、初期状態と FAQ などを開いた状態を測定します。
4. **承認して保存する。** 日時・料金・集合場所・ボタンの掲載値を確認します。依頼で指定した金額などと差があれば両方を表示します。値を押すと該当部品を直せます。確認後、版番号付きの承認ボタンを押します。イラストと CSS を含む単体の HTML と、入力・構成・測定結果・確認事項を含む JSON を別々に保存できます。
5. **やり直す。** サイト名を変更し、「版履歴」で差分を見て、以前の案を復元します。復元した内容は新しい版になり、再検証と承認が必要です。

自由入力の例です。日時や料金、FAQ の順序、ボタンの文言を変えて試せます。

> 家族向けの陶芸教室。８月２日午後２時半から１時間半。大人２５００円、子どもは無料。集合場所は青い塔。FAQを最後に。CTAは「空き日程を見る」。

### 失敗を再現する

[コンソール](https://kasugayuji0716-art.github.io/portolan-studio/#console)で「不具合を再現」を押します。スマホのボタンに最小幅 430 px を設定した新版ができ、ブラウザで再計測します。灯台の例では左余白を含む右端が 457 px に達し、390 px の画面を 67 px 超過します。PC が合格しても承認と出力は保留されます。

「同じ版で再試行」は同じ CSS を再測定します。「修正して再検証」は固定幅を解除して新版を両幅で測ります。検証結果で超過した部分と修正後の数値を、実行ログで版番号・試行・結果を追えます。

| 画面 | PC | スマホ |
| --- | --- | --- |
| ビルダー | [依頼とプレビュー](public/screens/builder.png) | [縦向きの表示](public/screens/builder-mobile.png) |
| AI 生成例 | [モデルと依頼の照合](public/screens/compare.png) | [提案の選択](public/screens/compare-mobile.png) |
| ライブラリ | [部品の検索と追加](public/screens/library.png) | [部品カード](public/screens/library-mobile.png) |
| コンソール | [失敗時の依存関係](public/screens/console.png) | [画面ごとの判定](public/screens/console-mobile.png) |
| 承認画面 | [金額の変更と元の指定](public/screens/review.png) | [掲載値の確認](public/screens/review-mobile.png) |

## アーキテクチャと技術判断

[全体の流れ](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)と[技術者向けのデータフロー・失敗時の分岐](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#data-error)を切り替えられます。[設計図の HTML](public/architecture.html) は単独でも開けます。

| 課題 | 実装と判断 | 関連コード |
| --- | --- | --- |
| 匿名で AI の判断を確かめたい | 推論環境を公開せず、実際の応答とその入力をペアで収録。同一の依頼でルール案と比べます。 | [Compare](src/ui/Compare.tsx) · [record](server/record.ts) |
| モデルの提案と依頼の指定が食い違う | Swift で文案と部品候補を構造化。依頼から読めた指定があれば優先し、日時・料金・集合場所の欄は別に組み立てます。 | [OnDevice](server/OnDevice.swift) · [proposal](src/core/proposal.ts) · [facts](src/core/facts.ts) · [planner](src/core/planner.ts) |
| 生成後も人が直せるようにしたい | React で入力途中の状態と確定した版を分離。TypeScript の型と Zod で部品の種類、重複、順序、文字数を検査します。 | [schema](src/core/schema.ts) · [Inspector](src/ui/Inspector.tsx) · [History](src/ui/History.tsx) |
| 見たページと保存物を揃えたい | 7種類の部品と3種類のオリジナル SVG を使用。プレビュー、測定、HTML 保存で同じ描画関数を使います。部品単体も持ち出せます。 | [Library](src/ui/Library.tsx) · [render](src/core/render.ts) · [CSS](src/core/template.css) |
| スマホだけの崩れを見落としたくない | 編集画面の縮尺から独立した2つの iframe で DOM を実測。横スクロール、操作要素のはみ出し・重なり・高さ 44 px 未満、ページ内リンク先の欠落を検出します。 | [measure](src/core/measure.ts) · [Review](src/ui/Review.tsx) |
| 古い版の結果で承認されるのを防ぎたい | 依存関係と版を一元管理し、結果の到着順に依存しないようにします。未指定の開催日・価格・集合場所は承認時に人に確認を促します。 | [workflow](src/core/workflow.ts) · [questions](src/core/questions.ts) · [useStudio](src/ui/useStudio.ts) |

### データの流れ

1. `Brief` はサイト名・依頼・テーマを持ちます。自由入力は `compose`、端末内モデルの応答と収録例は `assemble` で `Plan` を作ります。生成元を `demo`、`recorded`、`apple`、`ollama` に分け、推論に失敗しても別方式で自動生成しません。
2. `Plan` はボタン文言と順序付きの `Block[]` を持ちます。先頭はヒーロー、末尾は申込案内です。中間の見どころ、当日の流れ、料金、アクセス、FAQ は各1個まで。文字列をエスケープし、プレビューではスクリプト実行を許可しません。
3. `Job` は `revision`、`attempt`、幅別の `Report`、承認・出力の版を持ちます。編集中は出力を止め、変更を反映すると版を進めて検証結果と承認を破棄します。以前の版から復元するのは入力と内容です。
4. 実行中の版・試行・画面幅が一致した測定結果だけを採用します。両方の合格と `approved === revision` が揃うとページ全体を保存できます。出力完了はブラウザへのダウンロード要求を示します。

## ローカルで再現する

Node.js 22.13 以降と npm を使用します。E2E の実行には Google Chrome が必要です。確認環境は macOS 27.2.1、Node.js 24.1.0、npm 11.3.0 です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm run dev
```

[http://localhost:5176](http://localhost:5176) を開きます。デモと AI 生成例はこれだけで動きます。

## Local AI

### Mac の端末内モデルで生成する

Apple Foundation Models の日本語モデルが利用可能な Mac と、`xcrun swiftc` で FoundationModels をビルドできる開発環境を使います。確認環境は Apple Silicon、Swift 6.4.4 です。アプリがモデルをダウンロードすることはありません。

1. `npm run dev` を起動したまま別のターミナルで `npm run ai:apple` を実行します。
2. 開発版の「構成アシスタント」で「Mac 内 AI」を選び、架空の依頼を入力して「構成を生成」を押します。
3. コンソールで入力と出力、所要時間を確認します。生成中はキャンセルできます。失敗時は前の案が残り、依頼を修正して再試行できます。

[Node API](server/local.ts) の `POST /api/plan/on-device` から [固定の実行ファイル](server/apple.ts) を呼び、標準入力に依頼を渡します。Swift の `@Generable` と `@Guide` で提案の形式を指定し、TypeScript 側でも検査します。試作中に生じた部品の重複や長すぎる文案には、候補と件数の制約、受信後の検査で対応しました。文案内の典型的な金額・時刻・URL 表記も拒否します。内容の真偽は人が確認します。

公開した生成例を手元のモデルで再実行する場合は次のコマンドを使います。公開用の記録は上書きしません。

```sh
npm run build:apple
npm run --silent examples:apple > .artifacts/local-examples.json
```

収録した4回の所要時間は灯台 6,894 ms、焙煎 6,129 ms、帆船 6,277 ms、万華鏡 6,759 ms です。各1回のプロセス起動から JSON 受け取りまでの値で、性能保証や平均値ではありません。環境やモデルの更新により出力と所要時間は変わります。

### Ollama を使う場合

こちらは `POST /api/plan` でモデルから `Plan` を直接受け取る別実装です。名称・テーマは元の入力を使用します。**接続処理は模擬応答で検証し、実モデルの出力は未確認です。**

1. クラウド機能を無効にした Ollama を `127.0.0.1:11434` で起動し、構造化出力に対応した端末内モデルを用意します。
2. `npm run dev` と別のターミナルで `npm run ai` を実行します。モデル名の既定値は `qwen3:4b` です。別のローカルモデルは `OLLAMA_MODEL` で指定します。
3. 開発版で「Ollama」を選択して生成します。

どちらも Vite が同一オリジンのリクエストを `127.0.0.1:4319` の Node API に中継します。Host と Origin の一致、JSON 形式、入力 8 KiB、応答 64 KiB、同時1件、推論待ち60秒を制約にしています。公開ビルドに推論 API の呼び出しは含めません。

## テストとビルド

```sh
npm test
npm run build
npm run e2e
```

- [Vitest](tests) で構成選定、収録データ、入力と出力の制約、API の異常系、古い結果の破棄、HTML のエスケープ、版の復元を確認します。モデルや API キーは不要です。
- `npm run build` は型検査後に Vite で `dist/` を作ります。`npm run preview` で配布版を確認できます。
- [Playwright](e2e/studio.spec.ts) はビルド済みのプレビューをポート 4176 で起動します。Chrome の PC 1,440 × 900 とスマホ 390 × 844 で生成、編集、比較、承認、保存した HTML の再表示、障害復旧、設計図を試します。幅 320〜1,280 px の8条件で横幅も検査します。`CAPTURE=1 npm run e2e` でスクリーンショットを更新できます。
- 公開デモの確認には `STUDIO_URL=https://kasugayuji0716-art.github.io/portolan-studio/ npm run e2e` を使います。操作とダウンロードは匿名のテスト用ブラウザ内で完結します。
- 端末内モデルが使える Mac では `npm run e2e:apple` で [実モデルの E2E](e2e/real-apple.ts) を実行できます。開発サーバーと API を起動し、実際の応答から検証・承認・ファイルの再表示まで確認します。公開 URL は指定できません。

## 制約

- 日本語の規則に合わない表現、複雑な否定、複数の日程や価格条件は誤って解釈することがあります。未指定の値には架空の例が含まれます。
- 検証は2幅の初期表示と開閉部品をすべて展開した状態が対象です。文章の正しさ、コントラスト、全端末でのレイアウトやアクセシビリティ全般を保証しません。スマホは Chrome の端末エミュレーションです。
- 状態はタブのメモリ内に保持し、再読み込みでリセットします。以前の12版と直近60件の実行ログを参照できます。保存する JSON には依頼文や生成記録を含むため、架空の情報だけを入力してください。
- 予約ボタンは案内を開くだけです。予約受付、決済、認証・権限管理、生成ページの自動公開は行いません。承認はブラウザ内での確認です。

画面のアイコンなど、利用ライブラリの表記は [Third-party notices](public/THIRD_PARTY_NOTICES.txt) を参照してください。
