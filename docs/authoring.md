# 制作する人のための手順

[公開版](https://kasugayuji0716-art.github.io/portolan-studio/) では完成ページと制作記録を見られます。以下の処理は手元で動かします。サンプルはすべて架空です。秘密情報や、実在する依頼者・組織のデータは使わないでください。

## 1　完成した状態から検証する

[READMEの準備](../README.md#run) の後、リポジトリ直下で実行します。ここではAIへの送信はありません。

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

最初のコマンドは送信する内容を標準出力に表示するだけです。次は保存したAstraの回答を検査し、`out/commission-…/afternoon/` に特集を作ります。最後に表示された出力先の `out/` を `http://localhost:5178/` に置き換えて開きます。引数なしの `npm run yard:apply` では [特集の標準出力](http://localhost:5178/open-yard/afternoon/) を再構成します。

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

## 4　参考構造・追加部品と公開の境界

- [構造抽出の初期実装](../registry/README.md) は、公開例の決められた範囲や自作のHTMLをスクリプトを動かさずに解析します。`npm run dev:archive` の [ローカル版](http://localhost:5176/) では、「部品ライブラリ」で「参考サイトを追加」から自作の見本を読み込み、構造を抽出して設計例を再生できます。ローカル専用の実験画面で、現在のPagesには含めていません。
- OPEN YARD では参考サイトの導線を観察し、独自に実装しました。[v3](../registry/v3/README.md) は関数の境界を指定して抽出し、[v3.1](../registry/v3.1/README.md) は追加した比較機能を別版にしました。GitHubではそれぞれをコミットで固定しています。
- 変更は審査後に新しい配布版で扱います。一般のWebサイトから任意のReact実装を自動復元する機能や、モデルの返したコードをそのまま公開する機能はありません。
- `npm run build:public` で固定版を取得し、照合した配布物だけを `release/` に出力します。`works/approved.json` と `works/trace.json` はこのリポジトリで審査した作例に対応します。ローカルの生成候補や写真以外の制作記録一式をPagesの公開対象に追加する処理はありません。
