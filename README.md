# Portolan Studio

架空の体験ツアーを題材にした、春日裕次の個人開発プロジェクトです。依頼文からページを組み立て、PC とスマホの表示を測り、人が確認した版を単体の HTML として保存できます。

**[公開デモを開く](https://kasugayuji0716-art.github.io/portolan-studio/)**　·　[全体図とデータフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)　·　[部品を試す](https://kasugayuji0716-art.github.io/portolan-studio/#library)　·　[失敗と復旧を試す](https://kasugayuji0716-art.github.io/portolan-studio/#console)

**公開デモはルールベースです。** サインイン、API キー、課金は不要です。入力した依頼をサーバーに送信しません。実際の LLM への接続はローカル開発版のオプションです。

[![依頼文、テーマ、構成と灯台ツアーのライブプレビュー](public/screens/builder.png)](https://kasugayuji0716-art.github.io/portolan-studio/)

## まず試すこと

1. **依頼を変える。** 「サンプル」で「木立珈琲舎」を選び「構成を生成」を押します。灯台ツアーから焙煎体験に変わり、参加料金の 3,500 円や FAQ が反映されます。スマホでは「依頼・編集」から始めます。
2. **部品を選ぶ。** ライブラリで「当日の流れ」を検索し、「試す」で見本を確認して追加します。「ページ構成」で見出しや項目を変更し、「変更を反映」を押します。中間の部品は順序を変えたり、外したりできます。
3. **両画面を検証する。** PC とスマホの切り替えで実際の見え方を確認します。「レイアウトを検証」で 1,200 px と 390 px の初期表示を別々に測定します。
4. **承認して持ち出す。** 日時・料金・案内文を読み、版番号が付いた承認ボタンを押します。イラストと CSS を含む HTML と、入力・構成・検証結果を含む JSON を別々に保存できます。
5. **承認後に編集する。** サイト名を変更して「書き出し」を開きます。前の承認が無効になり、再検証が必要なことを確認できます。

自由入力の例です。日付や料金の表記、FAQ の位置、ボタン文言を変えて差を比較できます。

> 家族向けの陶芸教室。８月２日午後２時半から１時間半。大人２５００円、子どもは無料。集合場所は青い塔。FAQを最後に。CTAは「空き日程を見る」。

### 失敗を再現する

[コンソール](https://kasugayuji0716-art.github.io/portolan-studio/#console)で「不具合を再現」を押すと、スマホのボタンに CSS の最小幅 430 px を設定した新版を作ります。初期例では左余白を含む実測幅が 457 px になり、390 px の画面を 67 px 超過します。PC が合格しても承認と出力は保留されます。

「同じ版で再試行」は同じ CSS を再測定します。「修正して再検証」は固定幅を解除し、新版を両方の幅で測ります。ログで版番号、試行、実測結果を追えます。

| 画面 | PC | スマホ |
| --- | --- | --- |
| ビルダー | [依頼とプレビュー](public/screens/builder.png) | [縦向きの表示](public/screens/builder-mobile.png) |
| ライブラリ | [部品の検索と追加](public/screens/library.png) | [部品カード](public/screens/library-mobile.png) |
| コンソール | [失敗時の依存関係](public/screens/console.png) | [画面ごとの判定](public/screens/console-mobile.png) |

## アーキテクチャと技術判断

[操作できる設計図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)で「データフロー」と「スマホで失敗」を選ぶと、生成経路と承認を止める条件を確認できます。[設計図のソース](public/architecture.html)は単独で開けます。

| 課題 | 実装と判断 | 関連コード |
| --- | --- | --- |
| 匿名で入力に応じた結果を試したい | 公開版は日本語の語句、数値、言及順、除外指定から構成を決定します。ローカルの LLM と出力形式を揃えて後段を共有します。 | [planner](src/core/planner.ts) · [local API](server/local.ts) |
| 生成後も編集可能にしたい | React で依頼と確定済みの構成を分離。TypeScript の型と Zod で部品の種類、重複、順序、文字数を制約し、任意の生成コードを実行しません。 | [model](src/core/model.ts) · [schema](src/core/schema.ts) · [Inspector](src/ui/Inspector.tsx) |
| 使い回しても表示を揃えたい | 7種類の部品と3種類のオリジナル SVG を使用。プレビュー、測定、HTML 保存に同じ描画関数を使います。部品の単体見本も保存できます。 | [Library](src/ui/Library.tsx) · [render](src/core/render.ts) · [CSS](src/core/template.css) |
| 小さい画面の崩れを見落としたくない | 編集画面の縮尺とは独立した2つの iframe で、ブラウザが計算した矩形を計測します。要素の画面外への突出、横スクロール、操作領域同士の重なり、操作高 44 px 未満、ページ内リンク先の欠落を検出します。 | [measure](src/core/measure.ts) |
| 古い結果で公開判断をしたくない | 依存関係と版を一元管理し、結果の到着順に依存しないようにします。依頼に日付や金額などの記載が見つからないときは、承認画面で人に確認を促します。 | [workflow](src/core/workflow.ts) · [questions](src/core/questions.ts) · [useStudio](src/ui/useStudio.ts) |

### データの流れ

1. `Brief` はサイト名、依頼文、テーマを保持します。公開デモは `compose`、ローカル LLM は `POST /api/plan` を使います。選択した方式を記録し、失敗時に別方式へ自動切り替えしません。
2. `Plan` はボタン文言と順序付きの `Block[]` を持ちます。先頭はヒーロー、末尾は申込案内です。中間は見どころ、当日の流れ、料金、アクセス、FAQ を各1個まで選択できます。文字列は HTML 用にエスケープし、プレビューの iframe ではスクリプト実行を許可しません。
3. `Job` は `revision`、`attempt`、幅別の `Report`、承認・出力の版を管理します。編集中の依頼は承認対象から外れます。変更を反映すると版を進め、両結果と承認を破棄します。
4. 並列に届く測定結果は、実行中の版・試行番号・画面幅が一致したときにだけ採用します。両方の合格と `approved === revision` が揃うとページ全体を保存できます。コンソールの出力完了はブラウザへのダウンロード要求を示します。

## ローカルで再現する

Node.js 22.13 以降、npm、E2E 用に Google Chrome が必要です。開発時の確認環境は macOS、Node.js 24.1.0、npm 11.3.0 です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm run dev
```

[http://localhost:5176](http://localhost:5176) を開きます。デモはこれだけで動きます。

### ローカル LLM で構成を生成する場合

ローカル専用に設定した Ollama と、端末内に用意した構造化出力対応のモデルが必要です。Ollama のクラウド機能を無効にして使います。アプリはモデルを取得しません。

1. Ollama を `127.0.0.1:11434` で起動します。既定モデル名は `qwen3:4b` です。
2. `npm run dev` と別のターミナルで `npm run ai` を実行します。別のローカルモデルを使う場合は `OLLAMA_MODEL` で指定します。
3. 開発版の「構成アシスタント」で「Ollama」を選び、「構成を生成」を押します。

Vite が同一オリジンのリクエストを `127.0.0.1:4319` の Node API に中継します。Host と Origin の一致、JSON 形式、入力 8 KiB、上流応答 64 KiB、同時1件、推論待ち60秒を制約にしています。接続先はループバックに固定し、異常な出力は画面に反映しません。失敗時は設定を確認して再試行できます。

公開ビルドには推論 API の呼び出しを含めません。開発時には模擬応答を使い、ブラウザから API を経た形式エラーと再試行を確認しました。実モデルの生成品質や速度は未検証です。

### テストとビルド

```sh
npm test
npm run build
npm run e2e
```

- [Vitest](tests) は構成の選択、入力と出力の制約、ローカル API の異常系、旧版の結果の破棄、HTML のエスケープ、確認事項を検査します。モデルや API キーは不要です。
- `npm run build` は型検査後に Vite で `dist/` を作ります。`npm run preview` でローカルの配布版を確認できます。
- [Playwright](e2e/studio.spec.ts) はビルド済みのプレビューをポート 4176 で起動し、Chrome の PC 幅 1,440 px とスマホ幅 390 px で、編集、承認、ファイル再表示、障害復旧、設計図の操作を確認します。`CAPTURE=1 npm run e2e` で画面画像を更新できます。
- 本番を匿名で検証する場合は `STUDIO_URL=https://kasugayuji0716-art.github.io/portolan-studio/ npm run e2e` を使います。操作とダウンロードはテスト用ブラウザの中で完結します。

## 制約

- 作品中のツアー、団体名、日時、料金は架空です。日本語の規則に合わない表現や複雑な否定は誤って解釈することがあります。未指定の値を補完するため、掲載内容は人が確認します。
- 検証は2幅の初期状態と、表示中のリンク・開閉部品が対象です。文章の正しさ、画像と文字のコントラスト、全端末の表示やアクセシビリティ全般を保証しません。スマホテストは Chrome の端末エミュレーションです。
- 状態はタブのメモリ内で管理し、再読み込みでリセットされます。直近60件の実行ログを表示します。JSON に依頼文が含まれるため、架空の情報だけを入力してください。
- 予約ボタンはデモの案内を開きます。予約受付、決済、複数人の認証や権限管理、生成ページの自動公開は行いません。承認はブラウザ内の制作フロー上の確認です。

画面のアイコンなど、利用ライブラリの表記は [Third-party notices](public/THIRD_PARTY_NOTICES.txt) を参照してください。
