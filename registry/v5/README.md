# Portolan Library v5

[部品の使用例](https://kasugayuji0716-art.github.io/portolan-studio/patterns/) ・ [ページ構成の比較](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#layouts) ・ [入力を作る実装](../../tools/series/brief.ts) ・ [制作手順](../../docs/authoring.md)

Astraが設計を判断するための部品と規則を、公開画面の原稿から分けて管理しています。外部参照先はこの個人リポジトリの固定コミットです。ビルドは、手元のTypeScript・CSS・JSONと取得した正本が一致した場合だけローカルの実装を使います。閲覧中に外部のJavaScriptを読み込みません。

## 4つの粒度

| 単位 | 保存する情報 | 使い方 |
| --- | --- | --- |
| [UI部品](relations.ts) | v4の43点に役割・見た目・強さ・親の条件・相性・避ける使い方を追加 | イベントに依存しない8点に候補を限定。たとえば `ChoiceGroup` の選択動作は同じでも、建物の用途と校正の版ではスタイルと状態の持ち主が変わります。 |
| [セクション](catalog.ts) | 16種類。必要データ、満たす目的、先頭・本文・末尾、内部の依存先、配置の種類、隣接の推奨と禁止 | 15種類を今回採用。`Manifesto` は未採用。`PinBoard` は `Launch` と `Desk` の両方で使う補助部品です。 |
| [ページ構成](layouts.json) | 7通りの部品順序と、使用条件、採用時の配置の違い | 原稿・写真・価格を含めず、3案件の9つのページ種別から抽出。個別の作品に展開して15ページを生成します。 |
| [組版部品](recipes.json) | 番号、線、図形、欧文の順序と間隔・色・形、着想の出典、チェック条件 | Astraが案件ごとに1点定義。各ページの冒頭と末尾に、同じ設計の印を繰り返します。 |

## 適合する構成を選ぶ

建築の作品詳細と陶器の詳細は、どちらも対象、素材と寸法、次の作品を必要とします。[検索と再構成](composition.ts)では、素材が足りるか、目的を満たすかの両方が合った構成を候補にします。

| 使用先 | `ObjectView` | `Specifications` | `NextWork` |
| --- | --- | --- | --- |
| 建築 | 全景を横に広げる `wide` | 素材や面積と部分写真 `rail` | 作品名と番号 `type` |
| 陶器 | 写真の隣に価格としおり `portrait` | 寸法と質感を拡大した写真 `rail` | 次の作品の写真 `photo` |

`compatible` は合致した既存構成の候補だけを返します。新しい順序も許します。Astraが提案した順序を [planFor](../../tools/series/brief.ts) が検査し、必要な機能の抜け、主役の重複、同格の強い見出しの連続、不適切な隣接を拒否します。推奨の組み合わせは強制しません。

採用後は `bindLayout` が部品IDで原稿を戻します。別々の配列の位置で対応を推測しません。保存した構成と組版を差し戻した結果が採用案から変わっていたら [供給処理](../../tools/series/supply.ts) を中断します。

## ない部品を増やす

1. 必要な体験と不足を言葉にし、公開の参考先から繰り返し方や操作の原理を観察します。[3件の原票](../../works/series/briefs.ts) が実例です。
2. 小さな組版は [制限した語彙](contract.ts) で定義します。[描画](Binding.tsx)は既知の要素しか扱いません。HTMLや実行コードをモデル出力から挿入しません。
3. 新しい操作には状態・許す遷移・失敗時の挙動を定義し、TypeScriptで実装します。今回の例は位置付きコメント、修正版の確認と承認、記録の書き出しを備えた [校正画面](Proof.tsx) と [状態遷移](reviewState.ts) です。
4. [画面への割り当て](Page.tsx)、[写真と原稿](Collection.tsx)、[スタイル](styles/)と検査を揃えます。採用前の資料を保持し、審査した設計だけを登録します。新しい識別子が既存部品と衝突した場合や、採用後に同じ写真が再登場する場合は止めます。
5. ブラウザで採用箇所を撮影し、[使用例の目録](../../works/series/specimens.json)に保存します。次回の入力は [nextBrief](../../tools/series/nextBrief.ts) で作れます。保存後に3案件の資料作成を検査しました。これを使った追加入力の送信はしていません。

## 固定版の確認

[台帳](index.json) にはコードとスタイル、構成と組版、表紙の比較画像、原稿・審査記録への照合値が含まれます。正本のコミットと台帳のハッシュはライブラリの外側で固定します。v4は [v4.lock.json](../v4.lock.json)、v5は [v5.lock.json](../v5.lock.json) です。[実際に読み込んだ固定版](https://github.com/kasugayuji0716-art/portolan-studio/tree/5bd40b822e07ae71bb4dd030f5d6cd77ab9c841b/registry/v5) と [検証記録](../../works/next/github.json) を確認できます。v5の照合対象17ファイルには台帳自身を含みます。

```sh
npm run series:check
npm run series:input -- sen --with-stock --prompt
npm run series:check -- --github
```

最後のコマンドだけがGitHubの固定版を読み取ります。どのコマンドもモデルの呼び出しや公開を行いません。
