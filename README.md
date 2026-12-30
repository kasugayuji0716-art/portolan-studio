# Portolan Studio

**依頼から、次の案件でも使える部品まで。** 春日裕次の個人制作です。Astra 6.3 がサイトの目的、文章、実写、配色、構成を決めます。既存部品で足りないときは、参考構造から組み直すか、新しい部品を定義します。人が行うのは依頼、修正の指示と内容の承認です。

[**デモを試す**](https://kasugayuji0716-art.github.io/portolan-studio/)　·　[全体図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)　·　[データフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech)　·　[部品ライブラリ](registry/README.md)　·　[画面例](#screens)　·　[再現手順](#verify)

> **公開デモは無料・匿名の記録再生です。** 追加の推論や依頼文の自動送信は行いません。構造抽出、料金計算、HTML 生成、ブラウザによる検証、登録と出力はその場で実行します。自由入力は [Astra 6.3 との連携](#astra) に進みます。実在の人、組織、顧客に関する情報や秘密を入力しないでください。

[![Portolan Studio のPC画面。依頼、Astra の設計判断、灯台の写真を使うプレビュー、両幅の検証結果](public/screens/builder.png)](https://kasugayuji0716-art.github.io/portolan-studio/)

## 最初に試す3つの操作

1. **不足する部品を作る。** [灯台見学](https://kasugayuji0716-art.github.io/portolan-studio/)で「親子の合計料金を比べたい」を選び、人数を変更。スマホでは左下の「依頼・生成」を開きます。最初の依頼で大人を3,100円、子どもを900円に変えて「設計を再生」してから試すと、2人ずつで8,000円です。
2. **別の企画に再利用する。** 「別の企画でこの部品を使う」を押すと、帆船クルーズの内容で同じ料金部品が動きます。「判断の根拠」に選定理由と再利用したIDが残ります。初回と再訪時で登録状態が変わります。
3. **失敗から復旧する。** [実行状況](https://kasugayuji0716-art.github.io/portolan-studio/#console)で「不具合を再現」。スマホのボタンだけが67pxはみ出し、承認と出力が止まります。「同じ版で再試行」後に「正本に戻して再検証」を選び、内容を確認して承認。実写・CSS入りの単体 HTML と検証記録 JSON を保存できます。

### 参考サイトから部品が増える例

[ライブラリ](https://kasugayuji0716-art.github.io/portolan-studio/#library) で「参考サイトを追加」「自作の見本を読み込む」「構造を抽出」「写真教室の設計を再生」の順に選びます。[山の手帖](https://kasugayuji0716-art.github.io/portolan-studio/reference.html) は抽出用に作った架空の散策案内です。公開例のほか、自作または利用許可のある HTML 断片も使えます。

| 依頼 | Astra の判断 | 生成後に試せること |
| --- | --- | --- |
| [灯台写真教室](https://kasugayuji0716-art.github.io/portolan-studio/?demo=photo-class) | 通常のカードでは撮影のコツを個別に開けない。2列、写真、時刻、開閉の関係を取り出し、`slot-photo-tips` を定義 | 2つの時間の写真を見比べながら、片方の説明だけを開く |
| [野鳥観察会](https://kasugayuji0716-art.github.io/portolan-studio/?demo=birds) | 写真教室の時間比較を再利用。参加回数によって持ち物を切り替える `returning-visitor-kit` を追加 | 朝と昼の違いを確認し、2回目に持参する物を表示。初回は写真教室から始まる |
| [珈琲焙煎](https://kasugayuji0716-art.github.io/portolan-studio/?demo=coffee) と [陶芸教室](https://kasugayuji0716-art.github.io/portolan-studio/?demo=pottery) | [GOV.UK Tabs](https://design-system.service.gov.uk/components/tabs/) の見出しと対応パネルを、写真と料金付きの `course-switch` に再構成 | 浅煎りと深煎りを切り替え、同じ部品で陶芸の2コースを比較 |
| [ガラス工房](https://kasugayuji0716-art.github.io/portolan-studio/?demo=glass) | [USWDS Process list](https://designsystem.digital.gov/components/process-list/) の順序を残し、写真と時間を開閉できる `craft-steps` を追加 | 気になる工程だけ写真と所要時間を確認 |
| [森林散策](https://kasugayuji0716-art.github.io/portolan-studio/?demo=forest) | [Bootstrap の比較表](https://getbootstrap.com/docs/5.3/examples/pricing/) を基に、狭い画面で縦に並ぶ `weather-pair` を設計 | 晴れと雨で準備がどう変わるかを比較 |

写真教室から野鳥観察会への2件は、制作に使った GPT-6.3-Astra セッションがローカルの依頼ファイルを読み、新しい回答 JSON を作成して検証したものです。公開用には依頼番号や端末情報を除き、料金を変更できる形で記録しました。他の7件も同じモデルで作成した設計例です。[全9件の定義](src/director/cases.json) と [再生処理](src/director/replay.ts) を確認できます。

## 設計の要点

**共通のルールを固定し、部品の組み合わせは生成できるようにする。** 初期部品は10件、配色は6組、実写は15枚。参考元10件のうち8件を初期部品に反映しました。新しい構造は、許可した配置と欄を組み合わせて表現します。今回の9件の記録には、追加部品の定義が重複を除いて6種類あります。

| 処理 | 実装と判断の理由 |
| --- | --- |
| 配布と照合 | アプリから分離した [台帳と CSS の固定版](https://github.com/kasugayuji0716-art/portolan-studio/tree/66b762bda97cc6e0cad6ca01de814b4f716d5e57/registry/v1) を公開時に GitHub の別オリジンから取得。正本・CSS・写真の SHA-256 を照合。通信障害時は同じ版の控えを使い、不一致なら停止。[実装](src/director/registry.ts) |
| 参考元の構造 | [許可リスト](registry/src/references.ts) の公開例を事前取得。ブラウザで追加した URL は出典記録だけに使用。`parse5` で見出し、画像、リスト、列数などを抽出し、本文や外部スクリプトを捨てる。[抽出処理](registry/src/extract.ts) |
| 設計判断 | [依頼パケット](src/director/protocol.ts) に利用できる配置、部品、写真の説明、任意の参考構造、前の案と検証エラーを含める。Astra が各部品の採用理由、足りない点、確認事項を返す。設計の経路は「判断の根拠」で追える |
| 構造と表示 | [Zod と木構造の検査](src/director/contracts.ts) でモデル、版、依頼番号、役割、ID、出典、必要なデータを照合。未知の配置、重複、未使用部品は拒否。[レンダラー](src/director/render.ts) で文章をエスケープし、承認対象の HTML を組み立てる |
| 並列検証 | [同じ HTML を2つの iframe で実測](src/core/measure.ts)。幅1,200pxと390pxで横幅、操作高44px以上、はみ出し、重なり、リンク先、画像、開閉と選択後の表示を検査。端末切り替えは表示倍率だけを変える |
| 状態と承認 | [版と試行の制御](src/core/workflow.ts) で古い結果を無効化。両幅合格後にストック登録と承認を解禁。変更・復元時は新しい版にして再検証。承認済みの版だけ出力できる。[処理全体](src/workspace/useDirector.ts) |

[図で全体を見る](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)　·　[技術者向けデータフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech)　·　[実装判断と制約](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#why)

<a id="astra"></a>
## Astra 6.3 と新しい依頼を処理する

公開版で依頼を変更すると、記録に一致する料金変更以外は「Astra に依頼」に切り替わります。参考を指定したいときは「参考元を添える」を選びます。文章を修正するときは「追加の依頼を書く」で前の版を引き継ぎます。推論モデルは `gpt-6.3-astra` だけを対象とし、別モデルへの自動切り替えはありません。

| 経路 | 利用方法 | 確認範囲 |
| --- | --- | --- |
| 設計記録を再生 | 依頼例を選ぶ。認証・費用・外部モデル呼び出しなし | 9件の架空例をブラウザで操作。金額の反映と合計計算は TypeScript が実行 |
| 回答を読込 | 依頼を保存またはコピーし、自分の Astra 6.3 セッションに渡す。返った JSON を同じ画面で読み込む | ファイルと貼り付けの正常・異常系を検証。入力は依頼番号・宣言されたモデル名・構造で照合。ファイルの作成者は認証しない |
| ローカル連携 | `npm run bridge` と `npm run dev` を別々のターミナルで起動。画面の「連携を開始」を選ぶ | 写真教室と野鳥観察会で同じ制作セッションによる回答を確認。ファイルの受け渡しは自動、回答の作成は Astra 側で行う |
| Codex 接続 | `npm run bridge:codex` をファイル連携の代わりに起動。送信内容を確認して同意し、「Codex に送信」を実行 | 引数、同意、応答検査、失敗処理を模擬応答で検証。実際の自動推論は未確認。対応した CLI と認証、モデル利用権が必要。契約に応じて利用枠を消費する場合あり |

ローカルファイル連携では、Astra に `.artifacts/astra/<依頼番号>/brief.txt` を読ませ、同じ場所に `answer.json` を書き出します。画面を閉じずに作業します。ファイルの待機上限は10分です。キャンセル後の再試行は新しい依頼番号になります。依頼と回答はこの作業フォルダに残るため、Git の対象から除外しています。

[Node.js ブリッジ](server/astra.ts) はループバックだけで待ち受け、Host、Origin、接続方法、JSON 形式とサイズ、同時実行数を検査します。任意の Codex 接続では空の作業用ディレクトリから CLI を起動し、モデルを指定して標準入力経由で依頼を渡します。シェル、外部アプリ、プラグイン等を無効にする引数を使用します。CLI のバージョンや利用環境により対応が異なります。認証情報はアプリに入力しません。

<a id="stock"></a>
## 部品をストックする

- **端末内**　新しく定義した部品は両画面の合格後にこのブラウザへ保存します。保存先は `localStorage`。部品の名前・説明・構造・出典と照合情報を保持し、依頼文、本文、料金、写真そのものは登録しません。保存できない場合はそのタブの中で再利用できます。
- **共有候補**　承認後に「記録を保存」し、`npm run registry:review -- ./portolan-v2.json` に対象ファイルを渡します。承認版と正本を照合して HTML を再構築し、オフラインの Chrome で両幅を再計測。新しい部品と必要な出典を `.artifacts/review/` に出力します。
- **外部ライブラリ**　人が名称・説明・利用条件を確認してから採用します。公開アプリに GitHub の書き込み権限はありません。[正本へ反映する手順と配布仕様](registry/README.md) を参照してください。

<a id="verify"></a>
## 手元での再現と検証

Node.js 22.13 以上、npm、Google Chrome を使用します。開発時の確認環境は macOS、Node.js 24.1.0、npm 11.3.0 です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm run check
npm test
npm run build
npm run e2e
npm run e2e:bridge
```

- `npm run dev` で [ローカル試作](http://localhost:5176/) を起動。ファイル連携を使う場合は `npm run bridge` を先に起動します。使わない場合は `npm run build` 後に `npm run preview` で [静的版](http://localhost:4176/) も利用できます。
- `npm run e2e` は4176番ポートのプレビューを起動して検証します。手動のプレビューと同時に実行しません。`npm run e2e:bridge` はファイル連携専用で、制御したテスト回答を使います。Codex への推論依頼はしません。
- `CAPTURE=1 npm run e2e -- studio.spec.ts` は実際に操作した画面を `public/screens/` に記録します。`STUDIO_URL=https://kasugayuji0716-art.github.io/portolan-studio/ npm run e2e` で同じ操作を公開先に対して実行できます。可用性テストではそのブラウザ内だけで応答を置換します。
- `npm run registry:pack` は保存済みの参考構造と写真から台帳を再現します。`npm run references:read -- --check` は許可リストの公開例をオンラインで再取得し、構造差分を確認します。

| テスト | 対象 |
| --- | --- |
| [Vitest](tests/) | 記録の一致、料金反映、部品の競合・構造・出典、照合失敗、保存制限、承認と再試行、ブリッジの同意・タイムアウトなど |
| [Playwright の主要操作](e2e/studio.spec.ts) | PC 1,440×900、スマホ 390×844 の Chrome。部品の再利用、開閉・切替、出典追加、回答の読込、履歴復元、HTML の再読込と通信先を確認 |
| [障害復旧と画面幅](e2e/recovery.spec.ts) | 320〜1,440px の15幅。台帳と写真の破損、ストレージ拒否、本番での外部配信障害を再現 |
| [ローカル連携](e2e/file-bridge.ts) | ファイルの受け渡し、応答の確認、キャンセル、新しい依頼番号を検証 |

### 手元で承認記録を検証する

制作時にファイル連携で出力した[写真教室](docs/photo-class.json)と[野鳥観察会](docs/birds.json)の承認記録を収録しました。依頼番号は除いています。次のコマンドはローカルの写真と部品から当時の HTML を再構成し、ハッシュと現在の画面検査が両方とも通った場合にだけ、共有候補を生成します。所要時間は実行環境ごとに変わります。

```sh
npm run registry:review -- docs/photo-class.json
npm run registry:review -- docs/birds.json
```

1つ目の候補には時間比較の部品と出典が含まれます。2つ目では時間比較を再利用したため、追加した持ち物の部品だけが出力されます。

## 制約とデータの扱い

- 公開版の自由入力は、外部モデルへの自動送信・自動推論を行いません。設計記録の照合は金額と表記の正規化を除き、文面の一致が必要です。手動連携には利用できる Astra セッションが必要です。
- 部品は1ページ3〜10件、新規定義は1回4件まで。木構造は7階層、48ノード、反復は1部品に1つ。新しい操作原理、独自 JavaScript、指定外のスタイルや写真を追加するにはライブラリと実装の拡張が必要です。
- HTML 断片の取り込みは構造の再利用です。任意 URL の自動巡回や、見た目・コード・動作の完全複製は行いません。出典は公開 HTTPS URL のみ。使用権を確認した資料を使ってください。
- 端末の部品は36件まで。依頼と直近12版の履歴はページ再読み込みで消えます。ダウンロードした記録には依頼文や掲載内容が含まれます。SHA-256 は同一性の検査に使い、承認者やモデルの実行元の証明には使いません。
- 表示検証は Chrome の2つの論理幅での検査です。全端末、実機、全ブラウザ、色のコントラスト、文章の正しさ、法令やアクセシビリティ全体の適合は保証しません。生成ページで実際の予約、問い合わせ送信、決済は行いません。
- アプリは公開時に GitHub の固定版を読み込みます。写真は同一サイトから取得します。アクセス解析や外部フォントは組み込んでいません。実写は [Pexels](https://www.pexels.com/license/) の素材です。[写真別の出典](registry/source/photographs.json)・[参考構造](registry/source/references.json)・[第三者の権利表示](public/THIRD_PARTY_NOTICES.txt) を参照してください。

<a id="screens"></a>
## 画面例

下記はローカルの公開用ビルドを Chrome で操作して撮影したものです。台帳の表示は本番で配信元の照合結果に変わります。

| 画面 | PC | スマホ |
| --- | --- | --- |
| 依頼とプレビュー | [PC](public/screens/builder.png) | [スマホ](public/screens/builder-mobile.png) |
| 人数別の料金 | [PC](public/screens/change.png) | [スマホ](public/screens/change-mobile.png) |
| 参考元の抽出 | [PC](public/screens/source.png) | [スマホ](public/screens/source-mobile.png) |
| 再構成した写真教室 | [PC](public/screens/generated.png) | [スマホ](public/screens/generated-mobile.png) |
| 判断の根拠 | [PC](public/screens/compare.png) | [スマホ](public/screens/compare-mobile.png) |
| ストックとライブラリ | [PC](public/screens/library.png) | [スマホ](public/screens/library-mobile.png) |
| 失敗と復旧 | [PC](public/screens/console.png) | [スマホ](public/screens/console-mobile.png) |
| 承認と出力 | [PC](public/screens/review.png) | [スマホ](public/screens/review-mobile.png) |

## About this project

Portolan Studio is a personal project by Yuji Kasuga. Astra 6.3 plans pages, adapts reference structures and defines missing components against a versioned design library. The public demo replays recorded decisions and runs real browser checks before storing components or exporting a page.
