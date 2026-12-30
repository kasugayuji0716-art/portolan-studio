# Portolan Studio

**「金曜日も泊まれます」と書いても、仕事帰りの二人には、迎えの車に間に合うかが分かりません。** そこで宿の設備より先に駅の到着時刻を載せ、夕食と送迎を含む一泊の旅程をそのまま持ち帰れるようにしました。

Portolan Studio は、依頼主の事業と、サイトを訪れる人が決めたいことから設計を始めるAIサイトビルダーです。春日裕次の個人制作です。

[**制作デモを開く**](https://kasugayuji0716-art.github.io/portolan-studio/)　[架空の依頼書](docs/clients.md)　[カテゴリ別の部品](https://kasugayuji0716-art.github.io/portolan-studio/library/)　[設計図](https://kasugayuji0716-art.github.io/portolan-studio/approach.html)　[データフロー](https://kasugayuji0716-art.github.io/portolan-studio/approach.html#data)　[生成の記録](https://kasugayuji0716-art.github.io/portolan-studio/examples/)　[再現手順](#run)

[![金曜の空室を埋めたい宿主の相談と、その依頼から作ったサイトを並べた制作画面](docs/screens/workbench-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/)

**1分で見るなら** 「依頼書の全文」で発注のきっかけを読み、「訪問者」「設計と部品」を順に選んでください。部品を選ぶと、その箇所の実画面と採用理由を確認できます。「動作確認」から実際に使えるサイトを開けます。

制作画面は閲覧用です。ログイン・支払い・AI接続は不要です。会社、人物、発言、日程、価格はすべて架空です。写真は説明用の実写です。実在の事業者からの受注や改善実績を示すものではありません。

## 依頼と、完成サイトで確かめられること

| 依頼主の事情 | 訪問者が決めたいこと | 操作例 |
| --- | --- | --- |
| [灯待](https://kasugayuji0716-art.github.io/portolan-studio/)の宿主は、土曜の常連を値引きで移さずに金曜も泊まってほしい。 | 二人の退勤後、車なしで泊まれるか。 | [旅程](https://kasugayuji0716-art.github.io/portolan-studio/work/tomachi/#plan)で21:18着を選ぶと送迎対象外。20:42着に替えて夕食を追加すると、2名39,600円のメモを保存できます。 |
| [かさね製陶](https://kasugayuji0716-art.github.io/portolan-studio/brief/kasane/)の卸担当は、初回の「12客から」が補充にも当てはまると誤解された。 | 開店時にいくら要るか。一客欠けたらどうするか。 | [試算](https://kasugayuji0716-art.github.io/portolan-studio/work/kasane/#quote)で K-01 を12客から13客へ。送料が無料になり、初回22,880円と補充1客2,640円を並べて持ち帰れます。 |
| [岬野鍛造所](https://kasugayuji0716-art.github.io/portolan-studio/brief/misakino/)の工場長は、熟練者の動画と新人の仕事のギャップを減らしたい。 | 検品から始まる90日間を知り、応募の前に現場で何を聞くか。 | [研修期間](https://kasugayuji0716-art.github.io/portolan-studio/work/misakino/#days)を切り替えて質問を選びます。候補日と募集条件を含む見学メモを保存できます。 |

各メモは端末にテキストで保存されます。予約・発注・応募は受け付けません。個人情報を入力する必要はありません。

## 何をAIが決めるか

- **依頼の理解。** [依頼主と訪問者](works/commissions/clients.ts)は別々に定義しました。収益の仕組み、発注に至った出来事、訪問者の代替案、訴求を裏付ける事実、見送る提案を記録します。[業務条件](works/commissions/terms.ts)には時刻、価格、数量、募集条件を持たせます。
- **デザインの判断。** この版は Astra 6.3 の制作セッションで、設計から実装までを行いました。[設計案](works/commissions/plans.json)に見出し、実写、順序、参照した問い、採用理由、画面幅に応じた扱いを残しています。宿は夕暮れと明朝、器は青い品番と仕入れ台帳の罫線、鍛造所は火花に合わせた橙と太い日数表記を使っています。
- **再利用と追加。** [部品集](https://kasugayuji0716-art.github.io/portolan-studio/library/)は10カテゴリ68点です。初期の43点、実画面のある既存セクションなど16点、今回作った業種別セクション9点です。選択や保存の操作を共用し、必要な業務処理は追加します。[初回と補充の見積もり](https://kasugayuji0716-art.github.io/portolan-studio/library/section/SupplyQuote/)から、先に必要な品番カード、共用部品、実際の採用箇所へ移れます。
- **コードで守る条件。** [構成の検査](registry/v6/contract.ts)で根拠のない問い番号、品番と写真の不一致、先に必要な部品の欠落を検出します。金額、時刻、質問の選択は[同じTypeScript関数](registry/v6/rules.ts)で画面表示・メモ・設計図の例を計算します。登録外のコードの実行は許可していません。
- **固定と配布。** 共用部品、組み合わせの条件、業種別セクションをそれぞれ [v4](registry/v4.lock.json)・[v5](registry/v5.lock.json)・[v6](registry/v6.lock.json) のGitHubコミットに固定します。[公開用ビルド](tools/next/prepare.ts)は台帳と実装を照合し、Next.js App Router が静的に書き出した[許可済みのファイルとリンク](tools/next/export.ts)を確認します。

[![依頼主の事情と訪問者の迷いを基に、提案と条件判定を確認する対話式設計図](docs/screens/approach-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/approach.html)

## 実行記録と制約

今回の制作デモはセッション内で作成した設計を再生します。**この版で新たに Codex CLI を実行した回数は0回です。** [以前のCLI実験](https://kasugayuji0716-art.github.io/portolan-studio/examples/)では依頼ごとに実際に Astra 6.3 を呼び出しています。元の入力・応答・検証記録を分け、過去の結果を今回の依頼に付け替えていません。

[工程コンソール](https://kasugayuji0716-art.github.io/portolan-studio/record/layout/)では、工房見学の依頼が検査で止まった理由や、依存する工程、修正後の再検査を確認できます。[工房見学の実画面](https://kasugayuji0716-art.github.io/portolan-studio/#preview/home)と[依存関係図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)も残しています。

<details>
<summary>過去の CLI 実験、2案の比較、再利用できる条件を読む</summary>

### CLIを使った生成と検査

| 工程 | 動きと根拠 |
| --- | --- |
| 依頼と資料 | [架空の依頼・事実の原票](works/series/briefs.ts)と[実写候補20点](works/series/photography.json)を用意。参考サイト6件から、一覧の切り替えや指摘の位置を伝える工夫を読み取り、独自に実装しました。 |
| 提案 | [入力の組み立て](tools/series/brief.ts)で、使える機能、部品の親子関係・相性、実写・見本を渡します。Codex CLI の `gpt-6.3-astra` が案件ごとに構成、表紙2案、コピー、写真のID、組版部品の定義をJSONで返しました。 |
| 検査 | [Zod の型](registry/v5/contract.ts)と[構成検査](tools/series/review.ts)で、主役の重複、必要な操作の欠落、隣接禁止、写真・品目・参考先の取り違えを検出します。料金や寸法は原票から表示し、モデルが返したコードを実行しません。 |
| 比較と採用 | [実際の部品をChromeで描画](tools/series/compare.tsx)し、5幅で計測。制作セッションの Astra 6.3 が画面を見て採用案と修正を決め、Next.js の実装と仕上げを行いました。 |
| 登録と再利用 | [部品の正本](registry/v5/README.md)に、16種類のセクション、3つの新しい組版、原稿を切り離した7通りのページ構成を登録。保存した構成を読み直し、採用した設計と一致しなければ出力を止めます。 |
| ビルドと公開 | [GitHub上の部品の固定版](https://github.com/kasugayuji0716-art/portolan-studio/tree/5bd40b822e07ae71bb4dd030f5d6cd77ab9c841b/registry/v5)を[照合](tools/series/supply.ts)してから App Router で事前生成し、[許可した出力とリンクを検査](tools/next/export.ts)。[当時の公開検査](https://github.com/kasugayuji0716-art/portolan-studio/blob/dec5d8cebbe357b96c36894fee34ee4c0df9e08b/works/live.json)も残しています。 |

**実AIの範囲**　3案件を個人用Codex CLIで各1回実行しました。人が部品や文章を順番に指定する操作は設けていません。CLIが返すのは構造化した設計と原稿です。2案を見比べる判断と実装には、この制作セッションのAstraを使っています。公開までの全工程を無人で動かした実験ではありません。

| 案件 | 依頼に添えた画像 | 元の回答 | CLIの記録 | 比較と差分 |
| --- | --- | --- | --- | --- |
| SENKEI | 実写9点と部品見本2点 | [回答](works/series/sen/answer.json) | [実行記録](works/series/sen/receipt.json) | [計測](works/series/sen/comparison.json) ・ [A案を採用](works/series/sen/review.json) |
| 土白 | 実写8点と部品見本2点 | [回答](works/series/tohaku/answer.json) | [実行記録](works/series/tohaku/receipt.json) | [計測](works/series/tohaku/comparison.json) ・ [B案を採用](works/series/tohaku/review.json) |
| Cuepin | 実写3点と部品見本2点 | [回答](works/series/cuepin/answer.json) | [実行記録](works/series/cuepin/receipt.json) | [計測](works/series/cuepin/comparison.json) ・ [A案を採用](works/series/cuepin/review.json) |

各記録にはCLIの版、開始・終了時刻、モデル表示との照合結果、入力・出力形式・添付画像・回答のSHA-256を保存しました。手元で整合性を確認するための記録です。第三者による認証や、同じモデルの再実行で同じ提案が出ることは保証しません。

### 初期ライブラリでの判断

- **部品を使える条件も保存します。** [従来の43部品・10カテゴリ](https://kasugayuji0716-art.github.io/portolan-studio/library/)に、役割、見た目の強さ、必要な親要素、避ける組み合わせを[追記](registry/v5/relations.ts)。今回は8部品を案件間で共用しました。[選択ボタンの実例](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#contexts)では、動きと選択状態の伝え方を共用し、枠と色を変えています。
- **見本が足りなければ新しく作ります。** 今回はAstraが短い欧文、番号、線や印の並び方を定義しました。[3つの組版](registry/v5/recipes.json)を各ページの冒頭と末尾で使っています。新しい操作が必要な場合は、参考先で観察した原理と必要な機能からTypeScriptの部品を実装し、検査と登録を経て使います。[例は校正のピンと承認](registry/v5/Proof.tsx)です。
- **選んだ案を検査し直します。** 陶器ではB案へ替えると表紙と後半の写真が重複しました。[差分](works/series/tohaku/review.json)で後半を作業棚の写真に替え、文章と構成理由も更新。差分を外すと採用を止める[回帰テスト](tests/series.spec.ts)があります。
- **出力も検査します。** 建築の4つの詳細ページでは、幅1280・1440・1920pxの[計12条件で作品名が初期画面から外れました](works/series/sen/before.json)。写真の前に題を置き、拡大表示を追加して再検査しました。[修正前](docs/screens/sen-before-1440.jpg) ・ [修正後](docs/screens/sen-after-1440.jpg)
- **次の制作に残します。** [構成](registry/v5/layouts.json)と[採用画面20点](works/series/specimens.json)を登録。[次回の入力生成](tools/series/nextBrief.ts)は必要なデータ・操作に合う構成を抽出し、実画面を添えます。3案件で送信前の組み立てを確認しました。この資料での追加推論は行っていません。

[最初の事例 OPEN YARD](OPEN-YARD.md) も残しています。[工房の見学計画](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/)を作り、[制作コンソール](https://kasugayuji0716-art.github.io/portolan-studio/record/brief/)で工程の依存関係、データ不備による停止、修正後の再試行、部品の抽出を確認できます。

</details>

<a id="run"></a>

## ローカルで再現する

Node.js 22.13 以上、npm、Google Chrome を使います。保存済みの依頼と提案を利用するので、AIの認証情報は不要です。

```sh
npm ci
npm run brief -- --check
npm test
npm run build
npm run e2e
npm run brief:review -- --match
npm run series:review -- --match
npm run yard:surfaces
npm run preview
```

[ローカル試作](http://localhost:4184/portolan-studio/)を開けます。E2Eの専用ポートは4185です。開発中は `npm run dev` で [Next.jsの開発版](http://localhost:3184/portolan-studio/) を起動できます。

| 目的 | 手順 |
| --- | --- |
| 入力と部品候補を見る | `npm run brief -- kasane`。事業、問い、業務条件、写真ID、部品候補、出力スキーマを手元で組み立てます。 |
| 設計案を検査する | `npm run brief -- kasane proposal.json`。対象案件の案1件を検査します。出力の自動採用はしません。 |
| 部品を追加する | [業種別の設計と登録](registry/v6/README.md)に、見本の撮影、登録、固定の手順があります。 |
| 以前のCLI実験を調べる | `npm run series:check` と [制作手順](docs/authoring.md)。本物のモデル接続には個人の利用枠が必要です。 |
| 公開用の照合 | `npm run build:public` でGitHubの固定版を取得してビルド。コマンド自体は公開先に書き込みません。 |
| 公開後の検査 | `npm run verify:live`、`npm run e2e:live`、`npm run series:live` で、応答内容、操作、Chromeの画像を確認します。 |

## 検証と限界

- [GitHub Pagesでの検証](works/live.json)では、619ファイルと直接開いた101ページの計720件がHTTP 200を返し、配布時の内容と一致しました。PC・スマホ相当の操作テスト50件が成功し、同じ描画条件で比較した[初回表示と画面幅変更後の画像44組](works/commissions/live-views.json)もローカル版と一致しました。
- [テスト](tests/)は157件。[PC・スマホの実操作](studio/e2e/)は各25件です。旅程・試算・質問メモはダウンロードした中身まで検査します。ページの外部通信、HTTPエラー、JavaScript例外も検出します。
- [画面の検査結果](works/commissions/verification.json)に、業種別サイトの32幅、制作デモ・従来例などの21幅、部品集などの18幅の検査を分けて記録します。Chromeの画像照合は同じOSと描画条件を前提にします。見た目の意図やコピーの正しさには目視確認が必要です。
- スマホはChromeのタッチ対応エミュレーションです。実機、Safari、Firefox、支援技術全般での動作は未検証です。実際の顧客への取材、集客や業績の測定はしていません。
- 登録先の業務と部品に対応した制作例です。未知の業務やデザインに対応するには、必要なデータ・型・画面を追加して再検査します。任意のサイトの自動複製、無人での公開、汎用のオンライン生成サービスは提供していません。

[制作画面のスマホ表示](docs/screens/workbench-390.jpg) ・ [部品集](docs/screens/library-1440.jpg) ・ [設計図のスマホ表示](docs/screens/approach-390.jpg) ・ [出力と操作例](works/commissions/screens/) ・ [配信記録](works/live.json) ・ [写真の出典とライセンス](https://kasugayuji0716-art.github.io/portolan-studio/THIRD_PARTY_NOTICES.txt) ・ [掲載用の和英文](docs/portfolio.md)

## English

Portolan Studio turns a client's business problem and a visitor's decision into a working website. Follow Astra 6.3's design choices, inspect the versioned component library and try the finished interactions. Next.js and TypeScript enforce the business rules. All briefs are fictional. The public demo makes no model calls.
