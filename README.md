# Portolan Studio

**Astra 6.3 が依頼を読み、サイトの構成、写真、言葉を決めます。採用したデザインを次の制作で再利用できる、Next.js と TypeScript のサイトビルダーです。** 春日裕次の個人制作です。

[**3サイトを試す**](https://kasugayuji0716-art.github.io/portolan-studio/)　[制作記録](https://kasugayuji0716-art.github.io/portolan-studio/design/tohaku/)　[部品ライブラリ](https://kasugayuji0716-art.github.io/portolan-studio/patterns/)　[設計図](https://kasugayuji0716-art.github.io/portolan-studio/composition.html)　[データフロー](https://kasugayuji0716-art.github.io/portolan-studio/composition.html#data)　[再現手順](#run)

[![建築、陶器、校正サービスの3つの完成例を選べるPortolan Studio](docs/screens/gallery-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/)

すべて架空の依頼です。閲覧者はログインや支払いなしで完成サイトを操作し、制作時の比較と判断をたどれます。公開している制作画面は閲覧専用です。閲覧時のAI呼び出しはありません。

## まず1分で試す

| 完成サイト | できること | Astra が選んだ見せ方と記録 |
| --- | --- | --- |
| [SENKEI　線景建築設計室](https://kasugayuji0716-art.github.io/portolan-studio/sites/sen/) ・ 6ページ | 写真を送り、住宅と文化施設を絞り込む。作品を開いて全景を拡大し、部分写真と設計意図を読む | [軒の全景か、格子の近景か](https://kasugayuji0716-art.github.io/portolan-studio/design/sen/) |
| [土白　TOHAKU](https://kasugayuji0716-art.github.io/portolan-studio/sites/tohaku/) ・ 6ページ | 「飲む」「飾る」から器を選び、しおりで候補を保存。容量や口径を見比べる | [一客の写真か、白土と赤土の対比か](https://kasugayuji0716-art.github.io/portolan-studio/design/tohaku/) |
| [Cuepin　ポスターの校正](https://kasugayuji0716-art.github.io/portolan-studio/sites/cuepin/) ・ 3ページ | [校正画面](https://kasugayuji0716-art.github.io/portolan-studio/sites/cuepin/review/) で修正版の見出しと日付を確認し、承認記録を保存。[料金](https://kasugayuji0716-art.github.io/portolan-studio/sites/cuepin/pricing/) で人数と支払い周期を変える | [2件の指摘が初めから見えるか](https://kasugayuji0716-art.github.io/portolan-studio/design/cuepin/) |

**設計のポイント**を短く見るなら、[建築と陶器の詳細画面の比較](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#layouts)を開いてください。「全体を見る」「素材と寸法を確認する」「次を見る」という順序を共用しています。建築は周辺の風景まで見せる横長の写真、陶器は作品の形と価格を並べる縦長の写真です。題材に合わせて変える箇所を部品の仕様にしています。

## 何をAIに任せ、何をコードで守るか

| 工程 | 動きと根拠 |
| --- | --- |
| 依頼と資料 | [架空の依頼・事実の原票](works/series/briefs.ts)と[実写候補20点](works/series/photography.json)を用意。参考サイト6件から、一覧の切り替えや指摘の位置を伝える工夫を読み取り、独自に実装しました。 |
| 提案 | [入力の組み立て](tools/series/brief.ts)で、使える機能、部品の親子関係・相性、実写・見本を渡します。Codex CLI の `gpt-6.3-astra` が案件ごとに構成、表紙2案、コピー、写真のID、組版部品の定義をJSONで返しました。 |
| 検査 | [Zod の型](registry/v5/contract.ts)と[構成検査](tools/series/review.ts)で、主役の重複、必要な操作の欠落、隣接禁止、写真・品目・参考先の取り違えを検出します。料金や寸法は原票から表示し、モデルが返したコードを実行しません。 |
| 比較と採用 | [実際の部品をChromeで描画](tools/series/compare.tsx)し、5幅で計測。制作セッションの Astra 6.3 が画面を見て採用案と修正を決め、Next.js の実装と仕上げを行いました。 |
| 登録と再利用 | [部品の正本](registry/v5/README.md)に、16種類のセクション、3つの新しい組版、原稿を切り離した7通りのページ構成を登録。保存した構成を読み直し、採用した設計と一致しなければ出力を止めます。 |
| ビルドと公開 | [GitHub上の部品の固定版](https://github.com/kasugayuji0716-art/portolan-studio/tree/5bd40b822e07ae71bb4dd030f5d6cd77ab9c841b/registry/v5)を[照合](tools/series/supply.ts)してから App Router で事前生成し、[許可した出力とリンクを検査](tools/next/export.ts)。公開後は[配信ファイル](works/next/pages-manifest.json)と[本番の操作結果](works/live.json)を記録します。 |

**実AIの範囲**　3案件を個人用Codex CLIで各1回実行しました。人が部品や文章を順番に指定する操作は設けていません。CLIが返すのは構造化した設計と原稿です。2案を見比べる判断と実装には、この制作セッションのAstraを使っています。公開までの全工程を無人で動かした実験ではありません。

| 案件 | 依頼に添えた画像 | 元の回答 | CLIの記録 | 比較と差分 |
| --- | --- | --- | --- | --- |
| SENKEI | 実写9点と部品見本2点 | [回答](works/series/sen/answer.json) | [実行記録](works/series/sen/receipt.json) | [計測](works/series/sen/comparison.json) ・ [A案を採用](works/series/sen/review.json) |
| 土白 | 実写8点と部品見本2点 | [回答](works/series/tohaku/answer.json) | [実行記録](works/series/tohaku/receipt.json) | [計測](works/series/tohaku/comparison.json) ・ [B案を採用](works/series/tohaku/review.json) |
| Cuepin | 実写3点と部品見本2点 | [回答](works/series/cuepin/answer.json) | [実行記録](works/series/cuepin/receipt.json) | [計測](works/series/cuepin/comparison.json) ・ [A案を採用](works/series/cuepin/review.json) |

各記録にはCLIの版、開始・終了時刻、モデル表示との照合結果、入力・出力形式・添付画像・回答のSHA-256を保存しました。手元で整合性を確認するための記録です。第三者による認証や、同じモデルの再実行で同じ提案が出ることは保証しません。

## 一貫性を保ちながら増やせる仕組み

- **部品を使える条件も保存します。** [従来の43部品・10カテゴリ](https://kasugayuji0716-art.github.io/portolan-studio/library/)に、役割、見た目の強さ、必要な親要素、避ける組み合わせを[追記](registry/v5/relations.ts)。今回は8部品を案件間で共用しました。[選択ボタンの実例](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#contexts)では、動きと選択状態の伝え方を共用し、枠と色を変えています。
- **見本が足りなければ新しく作ります。** 今回はAstraが短い欧文、番号、線や印の並び方を定義しました。[3つの組版](registry/v5/recipes.json)を各ページの冒頭と末尾で使っています。新しい操作が必要な場合は、参考先で観察した原理と必要な機能からTypeScriptの部品を実装し、検査と登録を経て使います。[例は校正のピンと承認](registry/v5/Proof.tsx)です。
- **選んだ案を検査し直します。** 陶器ではB案へ替えると表紙と後半の写真が重複しました。[差分](works/series/tohaku/review.json)で後半を作業棚の写真に替え、文章と構成理由も更新。差分を外すと採用を止める[回帰テスト](tests/series.spec.ts)があります。
- **出力も検査します。** 建築の4つの詳細ページでは、幅1280・1440・1920pxの[計12条件で作品名が初期画面から外れました](works/series/sen/before.json)。写真の前に題を置き、拡大表示を追加して再検査しました。[修正前](docs/screens/sen-before-1440.jpg) ・ [修正後](docs/screens/sen-after-1440.jpg)
- **次の制作に残します。** [構成](registry/v5/layouts.json)と[採用画面20点](works/series/specimens.json)を登録。[次回の入力生成](tools/series/nextBrief.ts)は必要なデータ・操作に合う構成を抽出し、実画面を添えます。3案件で送信前の組み立てを確認しました。この資料での追加推論は行っていません。

[最初の事例 OPEN YARD](OPEN-YARD.md) も残しています。[工房の見学計画](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/)を作り、[制作コンソール](https://kasugayuji0716-art.github.io/portolan-studio/record/brief/)で工程の依存関係、データ不備による停止、修正後の再試行、部品の抽出を確認できます。

<a id="run"></a>

## ローカルで再現する

Node.js 22.13以上、npm、Google Chromeを使います。検証環境は macOS、Node.js 24.1.0、npm 11.3.0 です。通常のビルドとテストは保存済みの回答・画像を使い、APIキーやCodexへのログインは不要です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm test
npm run series:check
npm run build
npm run e2e
npm run series:review
npm run preview
```

[ローカル版を開く](http://localhost:4184/portolan-studio/)　E2Eは4185番を使います。開発中は `npm run dev` で [Next.jsの開発版](http://localhost:3184/portolan-studio/) を開けます。

| 調べたいこと | コマンド |
| --- | --- |
| 生成時の入力と候補 | `npm run series:input -- sen --prompt` |
| 実画面を使った次回用の入力 | `npm run series:input -- tohaku --with-stock --prompt` |
| 両案を5幅で描画 | `npm run series:compare` |
| 完成した部品を撮影 | ビルド後に `npm run series:specimens` |
| 採用画面と同じ画像か | 同じOS・Chrome環境で `npm run series:review -- --match` |
| 固定コミットをGitHubから読み取り照合 | `npm run build:public`。このコマンドは公開先に書き込みません。 |
| 公開ファイル・操作 | `npm run verify:live` と `npm run e2e:live` |
| 本番と手元の画像の比較 | ビルド後に `npm run series:live`。一覧と3サイトで2幅ずつ、初回と幅変更後をそれぞれPNGで比較 |

上記のコマンドはAIに送信しません。[制作手順](docs/authoring.md) に実際のAI接続を分けて記載しました。公開版は静的配信で、ブラウザにAPIキー・モデル接続・公開用の権限を持たせません。

## テスト、実画面、制約

- [単体・結合テスト](tests/) は既存例を含む144件。[実操作](studio/e2e/)はPCとスマホ幅で各19件。外部通信、ブラウザ例外、HTTPエラーも検査します。
- [Chromeでの表示検査](works/series/verification.json)は新しい15ページと制作画面・設計図の表示状態を合わせて24状態、320〜1920pxの21幅、計504条件。主見出し、横幅、画像の読み込み、ボタンの重なり、組版の反復を確認します。PCとスマホの採用案6枚は同じ環境でNext.js版の初期表示と照合しています。
- [GitHub Pagesでの確認結果](works/live.json) は530ファイルと86ページのURLが全件一致、操作テスト38件が成功。初回はCuepinの制作記録でHTTP 503が1回発生しました。200への復旧と内容の一致を確認後、変更なしで全件を再実行しています。
- [公開版とローカル版の画像照合](works/series/live-views.json) は16組のPNGが一致しました。GPU描画時に写真の縮小結果が揺れ、部分描画では角の色が1段階異なる場合があったため、両側とも同一のChromeでGPUと部分描画を無効にしています。[比較処理](tools/series/live.ts)
- スマホの実操作はChromeのタッチ対応エミュレーションです。実機・Safari・Firefoxでの挙動やアクセシビリティ全般は未検証です。実写は説明用で、実際の設計・製造実績を示すものではありません。
- 題材は登録済みの3業種です。校正は架空のポスター1点・2版・2件の指摘を体験できます。料金・承認はデモ用で、実際の契約・決済・外部送信はありません。候補と確認状態は端末内に保存し、保存不可の場合は開いたページ内だけで動作します。
- 参考サイトのコードや画像を取り込まず、公開情報から得た着想を独自に実装しました。[写真の出典](works/series/photography.json) ・ [Pexels License](https://www.pexels.com/license/) ・ [書体とライセンス](works/series/fonts/) ・ [配信する素材の一覧](https://kasugayuji0716-art.github.io/portolan-studio/THIRD_PARTY_NOTICES.txt)

[制作画面 PC](docs/screens/gallery-1440.jpg) ・ [スマホ](docs/screens/gallery-390.jpg) ・ [判断の記録](docs/screens/decision-1440.jpg) ・ [部品の見本](docs/screens/patterns-1440.jpg) ・ [設計図](docs/screens/series-diagram-1440.jpg) ・ [校正の承認](docs/screens/cuepin-approved-390.jpg) ・ [器の比較](docs/screens/tohaku-saved-390.jpg) ・ [表紙2案 × 3案件](works/series/screens/) ・ [掲載用の和英文](docs/portfolio.md)

## English

Portolan Studio turns a brief into a working website with Astra 6.3, Next.js and TypeScript. Explore three fictional sites, compare alternative designs and see how approved layouts return to a versioned component library. [Try the sites](https://kasugayuji0716-art.github.io/portolan-studio/) · [Architecture](https://kasugayuji0716-art.github.io/portolan-studio/composition.html) · [Component examples](https://kasugayuji0716-art.github.io/portolan-studio/patterns/)
