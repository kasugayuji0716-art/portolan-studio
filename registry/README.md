# Portolan Library

- [v5　3業種にまたがる構成と組版](v5/README.md) で、部品の役割、隣接条件、採用事例を管理します。[完成サイトの部品見本](https://kasugayuji0716-art.github.io/portolan-studio/patterns/)もあります。
- [v4　用途別の部品](v4/README.md) はNext.jsから使うTypeScript部品43件を10カテゴリに分けた版です。v5では、そのうち8件の実装を直接参照します。

- [v3.1　午後の特集](v3.1/README.md) は予算と時間で工房を比較する追加部品です。
- [v3　OPEN YARD](v3/README.md) は機能付きのReact部品10件。完成ページの分解、組み立て、表示と操作の照合を行います。
- [v2　宿と茶会](v2/README.md) は静的部品8件。実際の CLI 応答を使い、写真や文言を別の依頼へ差し替えます。
- 以下の v1 は、参考先の構造を観察して既存の部品にない構成を追加する初期実験です。

## v1 の部品定義

Astra 6.3 がサイトを設計するときに参照する、独立したデータとスタイルの配布単位です。React の画面から切り離しており、[定義](v1/library.json) と [スタイル](v1/surface.css) を同じ Git コミットから取得します。配信先をこの作品の GitHub リポジトリに限定し、契約の種類を `portolan.layout/1`、配布内容をコミットと SHA-256 で識別します。

## 何を固定し、何を増やせるか

| 対象 | 内容 |
| --- | --- |
| `vocabulary` | 使える配置、繰り返し、固定欄と項目欄。例えば `each` の内側に `fold` を置くと、写真を常時表示したまま説明だけを開閉できる |
| `palettes` | 紙面色、文字色、強調色、書体、角丸をまとめた6組 |
| `stock` | 初期部品10件。各部品はID、役割、入れ子の配置、任意の参考元IDを持つ |
| `sources` | 公開例10件の出典、選択した要素、見出し・画像の並び、列数の手掛かり、構造のハッシュ |
| `photos` | 実写15枚の説明、出典、バイト数、SHA-256。画像はこの作品と同じ配信元で提供 |
| `surface` | レスポンシブCSSファイルのSHA-256 |

既存の部品と違う構造が必要なら、Astra は不足点を明示し、既存の配置を組み合わせて新しい木を返します。写真、料金、文章を木から分離したので、別の依頼で同じ木に別の内容を流し込めます。任意の JavaScript や CSS は受け付けません。新しい操作そのものが必要な場合には、語彙・検査・描画・テストを共同で変更します。

## 参考元

[Bootstrap Heroes](https://getbootstrap.com/docs/5.3/examples/heroes/)、[Features](https://getbootstrap.com/docs/5.3/examples/features/)、[Pricing](https://getbootstrap.com/docs/5.3/examples/pricing/)、[GOV.UK Design System](https://design-system.service.gov.uk/components/tabs/)、[USWDS Process list](https://designsystem.digital.gov/components/process-list/) を参考にしました。出典ごとの対象要素と利用条件は [参考元一覧](source/references.json) と [ライセンス](licenses/) に記録しています。8件を初期部品の構造に反映し、2件は新しい構造を作る際に使います。実装、配色、掲載内容は独自に作成しました。

`npm run references:read -- --check` は [許可リスト](src/references.ts) 内の公開例を取得し、抽出した要素構造の変化を検出します。`--check` を外すと参照記録を更新します。通常のビルドやページ閲覧ではこれらのサイトに接続しません。`parse5` で実行せずに解析し、本文、画像、URL、スクリプト、任意の属性値は抽出しません。クラス名からは許可した列数と配置だけを取り出します。抽出処理は見た目や機能の完全な復元を保証しません。

写真は [Pexels の利用条件](https://www.pexels.com/license/) に従い架空の体験サイトに使用しています。[個別の撮影素材](source/photographs.json) と [第三者の権利表示](../public/THIRD_PARTY_NOTICES.txt) を確認できます。写っている場所・人と架空の企画に関係はありません。

## 端末のストックから正本へ

1. 新規部品を使ったサイトを生成し、PC とスマホの両方で検証する。合格後に部品を端末に保存する。正本は変更しない。
2. アプリで内容を承認し、「記録を保存」で得たファイルを `npm run registry:review -- ./portolan-v2.json` に渡す。版、部品、写真と HTML の照合後に、オフラインの Chrome で同じ検査をもう一度行う。
3. `.artifacts/review/` に作られる候補を確認する。出力は部品と追加出典の配列。依頼文やページ本文の欄を含めない。部品名・説明・出典にも個人情報や第三者の権利が含まれないか確認する。記録ファイルの作成者や承認者を暗号学的に証明する仕組みはない。
4. 採用する候補だけを [additions.json](source/additions.json) に加え、`npm run registry:pack` で定義を再生成する。既存ID・構造の重複は登録エラーになる。
5. 配布用のコミットを作り、アプリの [catalogRelease と libraryDigest](../src/director/registry.ts) を同じ版に更新する。記録デモとテストを再実行してから公開する。互換性のない変更は契約・保存領域の移行が必要。

端末での登録、候補作成、正本の更新はそれぞれ別の操作です。アプリも審査コマンドも GitHub への書き込みを行いません。
