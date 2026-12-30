# 制作する人のための手順

## 依頼主から始める制作デモ

[架空の依頼書](clients.md)と[業務条件](../works/commissions/terms.ts)を先に確認します。依頼主と訪問者、事業の課題と訪問者が自分で決めたいことを混ぜないでください。

- `npm run brief -- tomachi` で、使用できる部品、根拠となる問い、業務条件、写真IDと出力用スキーマを表示します。選択肢は `tomachi`、`kasane`、`misakino` です。外部に送信しません。
- `npm run brief -- tomachi proposal.json` で、案件1件分の提案を検査します。見出しと原稿は目視でも確認してください。[保存済みの案](../works/commissions/plans.json)はAstra 6.3の制作セッションで設計したものです。
- `npm run brief -- --check` は依頼と資料を照合します。部品の追加・撮影・固定は [v6 の手順](../registry/v6/README.md) にまとめました。

## 以前のCodex CLIによる制作実験

[公開版](https://kasugayuji0716-art.github.io/portolan-studio/) では完成ページと制作記録を見られます。以下の処理は手元で動かします。サンプルはすべて架空です。秘密情報や、実在する依頼者・組織のデータは使わないでください。

## 3サイトを生成・比較する

[READMEの準備](../README.md#run) のあと、以下は送信や追加推論なしで行えます。案件のキーは `sen`、`tohaku`、`cuepin` です。

```sh
npm run series:input -- tohaku
npm run series:input -- tohaku --prompt
npm run series:check
npm run series:compare
npm run build
npm run series:review
npm run series:specimens
```

1. [依頼と原票](../works/series/briefs.ts) にはページの目的、必要な機能、金額と寸法、参考先から得た着想を置きます。業種・依頼に応じた候補を作る処理は [brief.ts](../tools/series/brief.ts) にあります。画像を読む順番も入力に含めます。
2. `series:check` は保存したCLI回答、入力、出力形式、添付画像を照合し、[構成の規則](../tools/series/review.ts) を通して、採用案を部品の正本から再構成します。原回答を整形するとハッシュが変わります。
3. `series:compare` は未修正のA案とB案を実装済みの部品で描画します。Chromeで各5幅を測定し、比較用画像と計測値を `.artifacts/series-comparison-*` に出力します。1件に絞るには `npm run series:compare -- sen` を使います。
4. 制作セッションでは、画面を開き、写真の切れ方、他ページでの反復、余白、選んでから次に何ができるかを比較します。どちらを採用したか、変更前の値と修正理由を [review.json](../works/series/tohaku/review.json) に記録します。元の値と異なる差分は適用されません。
5. `series:review` は `release/` をChromeで検査します。結果は `.artifacts/series-measure-*/results.json` です。PCとスマホ幅の初期画面は採用時のJPEGと照合し、`--match` を付けたときは画像の不一致でも失敗します。OSやChromeの版により描画差が出る場合があります。
6. `series:specimens` は公開予定の画面をオフラインで開き、実際の部品を撮影します。選択部品は「住宅」「飲む」「修正版」を選択した状態を撮影します。出力は `.artifacts/series-samples-*` です。

### 次回の依頼に部品を使う

```sh
npm run series:input -- sen --with-stock --prompt
```

[次の制作資料](../tools/series/nextBrief.ts) は保存済みの依頼に、その目的とデータが満たせる構成、親子関係、3つの組版、実使用例のJPEGを加えます。各画面の主役を優先し、同じ役割では異なる業種の見本を先にします。添付上限は実写と見本を合わせ12点です。3案件で入力の作成と添付内容を検査しました。実際の3件の生成はこの登録より前で、当時の入力は `--with-stock` を外すと再現できます。

### 任意の実AI接続と候補の確認

ここからは個人のCLIで実際に依頼と画像を送る操作を含みます。公開デモや通常のテストでは行いません。アカウント、対象のモデル、送信する公開資料、利用枠と予算を自分で確認してください。

- [CLIの処理](../tools/edition/astra.ts) は `gpt-6.3-astra` を指定します。CLIの版、利用枠、各機能の無効化が必要です。枠を確認できないとき、自動で別モデルやAPIキーに切り替える動作はありません。
- 新しいチェックアウトで生成する場合の例は `npm run series:input -- sen --generate --confirm-included-use` です。明示した場合にのみ実行します。開始済みの同一案件は再送せず、失敗時も自動で再試行しません。利用料金の設定自体はこのプログラムでは変更できません。
- 回答と実行記録は `.artifacts/series-runs/sen/` に隔離します。承認前の候補を確認するには `npm run series:compare -- sen --candidate` を使います。次回用資料を添付した候補なら、生成・比較の両方で `--with-stock` を使います。比較は追加推論しません。
- 登録済みの案件には原稿、照合値、採用判断が紐づきます。新しい応答は別の制作記録として扱い、過去の記録を置き換えません。新しい業種や操作を扱うには原票、表示部品、検査、テストの追加が必要です。

### 部品の登録と再検査

[台帳の仕組み](../registry/v5/README.md) と [供給処理](../tools/series/supply.ts) を参照してください。以下は意図的に正本を更新する開発者向けです。

- 調整が必要なときは失敗した箇所を修正してから `series:compare` と `series:check` を再実行します。最新の承認済み比較データと画像だけを `works/series/` に保存します。必要な要素がない場合の代替案は、組版の定義、または検査された新しいTypeScript部品です。
- `npm run series:check -- --register-reviewed` は採用済みの3案件から `registry/v5/` 内の `recipes.json`、`layouts.json`、`index.json` を作り直します。台帳の食い違いを調べずに実行すると、意図しない差分を登録する恐れがあります。
- `npm run build` 後に撮影結果を確認し、`npm run series:specimens -- --save` で見本を更新します。再度ビルドし、`npm test`、`npm run e2e`、`npm run series:review -- --match` を行います。
- 外部の正本はGitHubの固定コミットを参照します。審査済みのコミットを指す `registry/v5.lock.json` と、台帳のSHA-256を照合します。`npm run build:public` はv3、v3.1、v4、v5を読み取り、検証後に静的ファイルを作ります。Gitへの書き込みは別の操作です。

## 初期事例 OPEN YARD

以下は工房の見学計画サイトと、そこから抽出した部品を扱う手順です。

## 1　Next.js で作例を再現する

[READMEの準備](../README.md#run) に沿って依存関係を入れ、リポジトリ直下で作業します。通常の検証ではAIを呼び出しません。

```sh
npm run build
npm run next:compare
npm run next:draft-test
npm run e2e
npm run yard:surfaces
npm run preview
```

[公開用の出力を手元で開く](http://localhost:4184/portolan-studio/)。開発中は `npm run dev` で [App Router の開発サーバー](http://localhost:3184/portolan-studio/) を使えます。開発と書き出しは同じ生成データを使うため、順に実行します。

[prepare.ts](../tools/next/prepare.ts) が原版を照合し、検査済みの入力、画像、CSSを用意します。Next.js は [制作画面](../studio/app/%28showcase%29) と [完成サイト](../studio/app/open-yard) を静的に書き出します。[export.ts](../tools/next/export.ts) が配信対象、ページ間リンク、参照ファイルを確認し、ページごとのスクリプトのハッシュを設定します。結果は `release/`、検査記録と以前の出力は `.artifacts/v6/` に分かれます。

### 原版の停止・再試行・承認を再現する

現在の画面と比較する基準を作った時点の処理です。

```sh
npm run yard:run
```

[実行処理](../tools/yard/pipeline.ts) が [依存関係を持つキュー](../tools/yard/queue.ts) で9工程を進めます。最初の「未確認の経路」と「43.78」は再試行の対象を確かめるために再現した停止です。前者は未記入の運営表から、後者は一時フォルダで最小高の修正を外した検査用ビルドから生じます。保存した回答と修正を戻すと、該当工程とそれに依存する処理だけが再開します。予期しない失敗や出力差はエラーになります。

`.artifacts/v5/run-…/` に実行記録、画面比較、候補のファイル一覧とハッシュ、検査した `site/` が残ります。Chromeとフォントの差により、別環境で初回のリンク高を同じ値で再現できない場合があります。通常の `npm run build` はこのエラー再現を必要としません。

ローカルでの承認は、出力を確認した後に `npm run yard:approve --` に続けて実行フォルダと、検査終了時に表示された64文字のハッシュを渡します。承認時にもう一度ハッシュと検査記録を照合し、実行フォルダの `approved/site/` に書き出します。保存済みの公開用承認記録を上書きせず、Gitへの登録やデプロイは実行しません。[承認処理](../tools/yard/reviewed.ts) ・ [配布時の照合](../tools/yard/seal.ts)

## 2　別の特集を依頼する

[追加の依頼](../works/afternoon/request.json) は本文と確認済みの補足だけです。工房、画像ID、参考にした公開ページ、ライブラリの条件は [プロンプト生成](../tools/yard/proposal.ts) が集めます。制作画面に部品を並べたり、見出しを一つずつ入力したりする手順はありません。

```sh
npm run yard:prompt -- works/afternoon/request.json
npm run yard:apply -- works/afternoon/answer.json
npm run edition:serve
```

最初のコマンドは依頼、参考先、写真IDとv4の43部品の利用条件を標準出力に表示するだけです。次は保存したAstraの回答を検査し、[別のNext.jsビルド](../tools/next/draft.ts) で `out/commission-…/open-yard/afternoon/` に特集を作ります。引数なしでも同じ保存済み回答を使います。最後のサーバーを起動してから、2番目のコマンドが表示した `http://localhost:5178/commission-…/open-yard/afternoon/` を開きます。

[入力変更のテスト](../tools/next/inspect-draft.ts) では、開始条件を正午から14時に変え、見出しや並べ方も変更します。`npm run next:draft-test` はPCとスマホ幅で、候補が3組から2組になり、選んだ二軒を予定表に追加できることを確認します。[実行結果](../works/next/draft.json) はテスト用に編集した入力によるもので、モデルを呼び出した回数は0です。

### 依頼の変更と修正

- 依頼ファイルのコピーで `brief` と `clarification` を変更して、同じ手順でプロンプトを出します。Astra 6.3 の回答は [出力形式](../tools/yard/proposal.ts) に沿ったJSONです。別の回答ファイルを `yard:apply` に渡すと、保存済みの例を上書きせずに検査用の別ページを作ります。
- 写真の参照先、部品の依存、対象時間帯、日付、予算上限、掲載文を検査します。新規の機能を提案する `candidate` が返った場合はコードを実行しません。提案内容を確認し、別版での実装、テスト、登録が必要です。
- この特集生成は二日間のイベントと二軒の組み合わせが対象です。予算、開始・終了、所要時間、見学・体験の条件、写真、見せ方、順序を変えられます。条件を満たす組がない場合には案内文と一覧へのリンクを残します。依頼の意味と結果の整合性は必ず人が確認します。

### 任意の実AI接続

下記の実生成は再現テストには含まれません。個人のCodex CLIのログイン、指定モデルへのアクセスと利用枠が必要です。送信内容と利用条件を確認した人だけが実行します。利用枠を消費する可能性があります。

```sh
npm run yard:generate -- works/afternoon/request.json --confirm-included-use
```

[呼び出し処理](../tools/edition/astra.ts) は既定のAPIキー環境変数を渡さず、ログイン状況と通常枠を確認し、読み取り専用の一時フォルダで `gpt-6.3-astra` を指定します。コマンドごとに生成は1回。自動再試行や別モデルへの切り替えはありません。モデルが返したJSONと実行記録は `.artifacts/requests/` に残します。応答に新しいコードが含まれる場合は審査用データとして保持します。公開サイトからこの処理を起動する経路はありません。

新しい特集用の接続は、保存済みの回答によるプロンプト・出力検査と組み立てを確認しています。実際にCLIからの自動生成を行ったのは次節の3件です。

## 3　新しいページを作ってから分解する

異なる題材の静的ページでは、最初から全ての部品に当てはめず、完成形を作ってから境界を決めています。[宿の依頼](../editions/kasane/brief.json) では参考サイトの観察、使用可能な実写の一覧、デザインの希望を用意しました。

| 実行経路 | 保存済みの根拠 | 再現コマンド |
| --- | --- | --- |
| AstraがHTML・CSS・判断理由を生成 | [生成記録](../editions/kasane/run/receipt.json) ・ [回答](../editions/kasane/run/answer.json) | `npm run edition:finish`、`npm run edition:check` |
| 完成ページをAstraが8部品に分解 | [分解案](../editions/kasane/division/answer.json) ・ [外部台帳](../registry/v2/index.json) | `npm run edition:extract` |
| 別の茶会の依頼で4部品を選んで利用 | [変更指示](../editions/yoinagi/run/answer.json) ・ [再構成結果](../editions/yoinagi/proof.json) | `npm run edition:rebuild` |

この表のコマンドは保存済みの回答を使います。`npm run edition:serve` で [宿](http://localhost:5178/kasane/) と [茶会](http://localhost:5178/yoinagi/) を確認できます。`edition:prompt`、`edition:divide`、`edition:reuse` は追加の生成指定なしなら依頼内容のみを表示します。

全く新しい静的ページの場合は、公開可能な写真と依頼ファイルを同じ構成で用意します。`npm run edition:prompt -- <依頼ファイル>` で内容を確認し、任意で `npm run edition:generate -- <依頼ファイル> <保存名> --confirm-included-use` を実行します。次に `npm run edition:preview -- <依頼ファイル> <保存名>` を使うと、検査した結果が `out/drafts/<保存名>/` に出ます。この生成コマンドも外部モデルに送信します。宿の完成版に対する分解と登録は当該作例専用です。

## 4　新しい部品を残す

1. 参考先の画面で解決している問題を観察し、利用者、操作、失敗時の挙動を書き出します。部品が足りない場合はAstraに実装案と根拠を作らせ、実行前に内容を確認します。
2. 使う画面を先に仕上げ、[設計メモ](../registry/v4/design.ts) に用途、粒度、分解元、守る動作を記します。1部品を1ファイルに置き、ファイルと同名の関数を名前付きでエクスポートします。引数の型はオブジェクト型として明記します。
3. [登録処理](../tools/next/catalog.ts) はTSXの静的な参照を解析します。現在の登録対象はこの作例の3ページで、初版または追加版に分解元がある部品です。別の題材に使う際は、ページの入口、出典、検証データも更新します。
4. `npm run stock:register` で台帳を作り、`npm run stock:diagram` で設計図に反映します。変更した正本を配布するには、審査したコミットと台帳のダイジェストを [固定版の指定](../registry/v4.lock.json) に記録します。新しい外観が意図したものなら原版の承認と比較基準も更新します。
5. [撮影手順](../tools/next/capture.ts) に表示状態を追加します。既存版は `npm run build` の後、`npm run stock:capture` で作業用フォルダに撮影できます。新しい部品の画像がまだない場合は `npm run stock:capture -- --fresh` で完成サイト3ページだけを別にビルドして撮影します。見本を登録するときは `--save` を足すと `studio/specimens/` と `studio/samples.json` を更新します。
6. 動作見本には [対象一覧](../studio/src/demoIds.ts) と [操作例](../studio/src/Examples.tsx) を使います。状態は見本内で完結させ、完成サイトの保存データには書き込みません。型検査、画面比較、操作検査を再実行します。

## 5　参考構造・追加部品と公開の境界

- [構造抽出の初期実装](../registry/README.md) は、公開例の決められた範囲や自作のHTMLをスクリプトを動かさずに解析します。`npm run dev:archive` の [ローカル版](http://localhost:5176/) では、「部品ライブラリ」で「参考サイトを追加」から自作の見本を読み込み、構造を抽出して設計例を再生できます。ローカル専用の実験画面で、現在のPagesには含めていません。
- OPEN YARD では参考サイトの導線を観察し、独自に実装しました。[v3](../registry/v3/README.md) は関数の境界を指定して抽出し、[v3.1](../registry/v3.1/README.md) は追加した比較機能を別版にしました。GitHubではそれぞれをコミットで固定しています。
- 変更は審査後に新しい配布版で扱います。一般のWebサイトから任意のReact実装を自動復元する機能や、モデルの返したコードをそのまま公開する機能はありません。
- `npm run build:public` で固定版を取得し、照合した配布物だけを `release/` に出力します。`works/approved.json` と `works/trace.json` は照合に使う原版に対応します。ローカルの生成候補やCLIの実行フォルダはPagesの配信対象に含めません。公開したファイルの一覧とハッシュは [配布時の記録](../works/next/pages-manifest.json) で確認できます。
