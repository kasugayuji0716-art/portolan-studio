# OPEN YARD ｜ Portolan Studio の最初の工房見学サイト

[最新の3サイトと検証](README.md) ・ [OPEN YARDの制作記録](https://kasugayuji0716-art.github.io/portolan-studio/record/brief/) ・ [従来のプレビュー](https://kasugayuji0716-art.github.io/portolan-studio/#preview/home)

**Astra 6.3 が依頼からサイトを設計し、完成した画面を次の依頼に使える部品として残すシステム。** 春日裕次の個人制作です。

[**完成サイトを試す**](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/)　[制作画面](https://kasugayuji0716-art.github.io/portolan-studio/#preview/home)　[**部品ライブラリ**](https://kasugayuji0716-art.github.io/portolan-studio/library/)　[全体図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)　[部品構造](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#parts/VisitCard)　[データフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech)　[再現手順](#run)　[本番検証](works/live.json)　[掲載用の日英文](docs/portfolio.md)

制作画面と完成サイトの両方を **Next.js App Router と TypeScript** で実装しています。架空のイベントを題材に、依頼の読解、参考サイトの観察、実写の選定、制作、検証、部品の抽出と追加依頼への再利用を記録しました。公開デモは匿名・無料です。

[![Portolan Studioの制作画面。左に鍛造の実写を使った完成サイト、右に依頼とAstraの設計判断](docs/screens/studio-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/#preview/home)

## 1分で試す

題材は、架空の町の6工房を歩いて巡る「OPEN YARD 灯町工房開放日」です。公開した制作画面は閲覧専用で、出力したサイトはログインなしで操作できます。実在の催事や予約受付にはつながりません。

1. [工房と時間](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/#program) で、土曜日の金工 **10:00**、ガラス **10:45** の順に押します。
2. 金工の終了は10:40。次の工房まで徒歩12分なので **7分不足** します。提案された **11:30** の回を追加します。
3. 「見学プラン」で、徒歩12分と到着後の余裕38分を確認し、予定表をテキストで保存します。[午前のコース](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/guide/) に移っても選んだ回が残ります。

最初から試すには見学プランから各予定を外します。保存するのはブラウザ内の見学回IDだけです。端末保存を無効にしている場合も、同じページ内の操作と予定表のダウンロードは可能です。

## 追加依頼で、設計がどう変わるか

> 土曜の午後に90分。1人1,000円以内で、見学と体験を一つずつ。歩く時間が短い順に知りたい。

[午後の特集](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/afternoon/) はこの追加依頼への出力です。最初に選ばれるのはガラス見学と木工体験。所要75分、徒歩4分、600円です。開始が早い順でも比較できます。

| 制作上の問い | 判断と確認先 |
| --- | --- |
| どの写真を主役にするか | 工房を知らない人にも作業が伝わる鍛造の写真を選び、日時を残したまま6工房を送れる構成にしました。[依頼と観察](works/open-yard/inputs/request.json) ・ [Astraの構成とコピー](works/open-yard/inputs/direction.json) |
| 歩いて間に合うか | 未回答の所要時間では候補を確定しません。回答後はTypeScriptで予定の前後を計算します。[確認の記録](https://kasugayuji0716-art.github.io/portolan-studio/record/facts/) ・ [判定処理](registry/v3/plan.ts) |
| 部品の境界をどこに置くか | まず2ページを完成させ、単独で守る動作を決めてから10部品を抽出しました。[分解指示](works/open-yard/inputs/division.json) ・ [初版の部品](registry/v3/README.md) |
| 午前コースをそのまま使えるか | 固定コースでは複数の候補を比較できません。ヘッダー・詳細・予定表・開催概要・フッターを共用し、候補を検索して比較する部品を1つ加えました。[追加依頼](works/afternoon/request.json) ・ [設計回答](works/afternoon/answer.json) ・ [追加部品](registry/v3.1/README.md) |

## 完成サイトをどう分けたか

[部品ライブラリ](https://kasugayuji0716-art.github.io/portolan-studio/library/) は、**用途**と**部品の大きさ**を別々に指定できます。基本部品19件、複合部品18件、セクション6件の計43件です。3つのページ本体と状態管理のコードは数に含めていません。

[![用途別に分類した実写のプレビューと、部品名・種類・TypeScriptの識別子](docs/screens/stock-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/library/)

| 用途 | 例 | 用途 | 例 |
| --- | --- | --- | --- |
| [ボタン 4](https://kasugayuji0716-art.github.io/portolan-studio/library/category/actions/) | 件数付き、保存 | [選択・切り替え 4](https://kasugayuji0716-art.github.io/portolan-studio/library/category/select/) | 時刻、単一選択 |
| [ナビゲーション 4](https://kasugayuji0716-art.github.io/portolan-studio/library/category/navigation/) | ページ内リンク | [見出し・ラベル 5](https://kasugayuji0716-art.github.io/portolan-studio/library/category/identity/) | 日付、写真の番号札 |
| [写真・ビジュアル 4](https://kasugayuji0716-art.github.io/portolan-studio/library/category/media/) | カルーセル | [カード・リスト 5](https://kasugayuji0716-art.github.io/portolan-studio/library/category/cards/) | 見学カード、明細 |
| [データ表示 5](https://kasugayuji0716-art.github.io/portolan-studio/library/category/info/) | 合計、移動時間 | [通知・開閉 4](https://kasugayuji0716-art.github.io/portolan-studio/library/category/feedback/) | 代替案、よくある質問 |
| [ダイアログ 3](https://kasugayuji0716-art.github.io/portolan-studio/library/category/dialogs/) | 予定表、詳細 | [ページセクション 5](https://kasugayuji0716-art.github.io/portolan-studio/library/category/sections/) | 工房一覧、コース比較 |

- [時刻ボタン](https://kasugayuji0716-art.github.io/portolan-studio/library/TimeSlot/) で「移動不足」を開くと、実際に撮影した表示を確認できます。「動作を試す」では時刻を入れ替えたり、選択を外したりできます。見本での操作は完成サイトの予定に影響しません。
- [部品の構造](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#parts/VisitCard) で見学カードを選ぶと、写真、時刻ボタン、代替案との関係が分かります。[時刻ボタンの型](registry/v4/select/TimeSlot.tsx) は時刻の表示と操作だけを受け持ちます。[見学カード](registry/v4/cards/VisitCard.tsx) が [移動の判定](registry/v3/plan.ts) を呼び、参加できない理由を表示します。代替案は [Advice](registry/v4/feedback/Advice.tsx) で示します。
- 全部品に[実画面から撮影した例](studio/specimens/) があり、計59点です。[10部品は単独の動作見本付き](https://kasugayuji0716-art.github.io/portolan-studio/library/?demo=1) です。[28部品は見学プランの共有状態が不要](https://kasugayuji0716-art.github.io/portolan-studio/library/?free=1) です。共通CSSや親要素のスタイルが必要な部品もあります。

## 技術判断と実装

| 問い | 実装と理由 |
| --- | --- |
| AIは何を根拠に選ぶか | [依頼の組み立て](tools/yard/proposal.ts) で参考先、許可した写真、時刻表と、[GitHub上の正本](https://github.com/kasugayuji0716-art/portolan-studio/tree/d8f9e60bf29e66890cb7d7e1bbc3796d10bd37f7/registry/v4) の43部品のカテゴリ・動作条件・依存関係を渡します。足りない機能は新規TSX案として保存し、審査前のコードは実行しません。 |
| 部品一覧はどう維持するか | [Astraが決めた分け方と用途](registry/v4/design.ts) を基に、[TypeScriptの構文解析](tools/next/catalog.ts) で引数型、親子、使用ページを [台帳](registry/v4/index.json) に記録。未登録の依存、循環、ページから参照されない部品を検出します。条件付きで表示される部品も含みます。 |
| Next.jsを選んだ理由 | [App Router](studio/app/) で制作記録、カテゴリ、部品、完成サイトに固有のURLを用意。ビルド時にデータを読み、HTMLを生成します。検索や見学プランなど操作が必要な部分はReactのクライアントコンポーネントで実装。公開先のGitHub PagesではNode.jsサーバーが不要です。 |
| デザインの一貫性をどう守るか | [基本版](registry/v3/) と [拡張版](registry/v3.1/) の22ファイルと、[再分解したv4](registry/v4/) の48ファイルを自分のGitHubから取得し、固定コミット、SHA-256、審査したローカル実装を照合。通過した実装だけをビルドします。[取得記録](works/next/github.json) ・ [検査処理](tools/next/supply.ts) |
| 条件が変わると何が変わるか | 保存した設計回答を使って、午後の開始条件を12時から14時に変更。別のNext.js出力で候補が3組から2組になり、PCとスマホ幅の両方で予定に追加できました。[入力変更の実装](tools/next/inspect-draft.ts) ・ [記録](works/next/draft.json) |

[![見学カードを使う親と、組み込まれた3つの子部品](docs/screens/map-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#parts/VisitCard)

## AIを使った範囲

| 経路 | 実施したこと |
| --- | --- |
| OPEN YARD | 制作時の `gpt-6.3-astra` セッションが参考サイトを読み、構成・コピー・写真・実装・部品の分け方を設計。リポジトリに判断と実装を保存しました。 |
| Codex CLI 経由の実生成 | **別の架空例で3回**実行。宿のサイトを生成し、完成後に分け方を決め、保存した8部品のうち4部品を茶会に再利用しました。[依頼・モデル照合・生の回答](editions/yoinagi/README.md) |
| 新しい特集の自動生成 | [CLI接続](tools/yard/afternoon.ts) と [出力検査](tools/yard/proposal.ts) を実装。今回の特集は保存したセッション回答で検証しました。この特集用の追加推論は未実行です。 |
| 公開サイト | 保存済みの制作記録を表示し、見学回の判定・並べ替え・予定表出力はブラウザで実行します。閲覧者の入力でモデルを呼び出す機能はありません。 |

[新しい依頼の渡し方、部品の追加、参考サイトから構造を抽出する方法](docs/authoring.md)

## 失敗と再試行

[制作記録](https://kasugayuji0716-art.github.io/portolan-studio/record/brief/) は [9工程の実行ログ](works/trace.json) を読みます。保存済みの入力で、実際に起きた二つの停止を再現した検証記録です。

- 金工からガラス工房までの時間が未確認。回答後は依頼と構成案をそのまま使い、運営表の確認から再開しました。
- 幅768pxで写真上のリンクの高さが43.78px。今回の検査基準44pxを満たすよう最小高を48pxにし、画面検査から再開しました。[修正前](works/open-yard/evidence/before.json) ・ [修正後](works/open-yard/evidence/approved-layout.json)
- 別の操作テストで、詳細を閉じた後にキーボードの操作位置が戻らない問題も見つかりました。[共有パネルを修正](registry/v3/Panel.tsx) して部品の版を更新し、再検査しました。

- 初回のNext.js公開時には、検索欄や選択欄が操作できるように見えても、読み込み中に入力すると反映されない場合がありました。HTMLを先に表示し、[操作の準備](studio/Ready.tsx) が整ってから入力を有効化。JavaScriptだけを保留する検査を追加しました。

検査後の原版23ファイルと入力を [承認記録](works/approved.json) に固定します。次に、[Next.jsの書き出し](tools/next/export.ts) で配信を許可したファイルに限定し、[HTMLの参照先](tools/next/links.ts) を確認します。承認は記録したハッシュによる同一性の確認です。第三者による電子署名はありません。

<a id="run"></a>

## ローカルで再現する

Node.js 22.13以上とGoogle Chromeを使います。検証環境はNode.js 24.1.0、npm 11.3.0、macOS上のChromeです。依存関係のインストール後、通常のビルドと検査にAPIキー、GitHubトークン、Codexへのログインは不要です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm test
npm run build
npm run e2e
npm run next:compare
npm run next:draft-test
npm run yard:surfaces
npm run preview
```

[ローカル表示](http://localhost:4184/portolan-studio/) は `release/` を配信します。E2Eは専用のポート4185で動きます。開発中の編集には `npm run dev` で [Next.jsの開発サーバー](http://localhost:3184/portolan-studio/) を起動します。

| コマンド | 内容 |
| --- | --- |
| `npm run stock:capture -- --fresh` | 完成サイトだけを別にビルドし、43部品の見本を `.artifacts/v6/` に撮影 |
| `npm run yard:run` | 原版の未確認の徒歩時間、初回のCSS、修正と再試行、3ページの再構成を再現。結果は `.artifacts/v5/` に分離 |
| `npm run yard:prompt` ・ `npm run yard:apply` | 送信前の依頼を表示し、保存済みの設計回答を別のNext.jsサイトに出力。追加推論なし |
| `npm run edition:rebuild` | CLIの保存済み回答で宿と茶会を再構成。追加推論なし |
| `npm run build:public` | 自分のGitHubに保存した各固定版を取得して照合し、公開用ファイルを生成。GitHubへの書き込みなし |
| `npm run verify:live` ・ `npm run e2e:live` | GitHub Pagesの配信内容を[公開時のファイル一覧](works/next/pages-manifest.json)と照合し、PC・スマホ幅の操作を検査 |

Next.jsのビルドIDは毎回変わります。`verify:live` は公開時の記録を使うため、再ビルド後も公開版を確認できます。`npm run verify:live -- --local` は、実際に配布した `release/` が残っているときの直接比較用です。Viteは初期のローカル実験画面と保存済み作例の閲覧に使います。公開版のビルドはNext.jsです。

## テストと制約

- [Vitest](tests/) の126件はv6公開時点での合計です。現在の検査は[総合README](README.md)を参照してください。見学回のテストでは、全36回から選ぶ2件・3件の組み合わせ7,770通りを別の判定実装と照合します。
- [Chromeの操作テスト](studio/e2e/portfolio.spec.ts) は12シナリオをPC・スマホ幅で計24件。満席、提案、時間変更、別タブ、保存不可、ダウンロード、検索、親子の移動、部品見本、設計図、JavaScriptが遅い場合と無効な場合の操作を含みます。
- [原版とNext.js版](works/next/parity.json) を同じChromeで320、390、768、1024、1440pxで開き、3ページの全画面PNGを15組比較。比較時はGPU描画を無効にします。[制作画面、部品と設計図の検査](works/surfaces.json) は81状態・18幅の1,458通りです。スマホはChromeの端末エミュレーションです。実機や異なるブラウザ間の一致は未検証です。
- 新しい特集の自動組み立ては、このイベント用の6つの上位部品を対象にしています。新しい機能は提案、実装、審査、台帳への登録が必要です。一般のWebサイトから任意のコードを自動複製する仕組みはありません。
- 時刻・料金・空席は架空の固定データです。徒歩は工房間の片道分数で、駅からの往復、混雑、休憩を含みません。2日間・6工房を前提にした実装です。同時編集の競合解決、実予約、決済、運営用の認証基盤はありません。
- [燕三条 工場の祭典](https://kouba-fes.jp/) と [RENEW](https://renew-fukui.com/contents/#tour) の公開ページで導線を観察しました。実装・文章は独自です。[実写13点の出典](works/open-yard/inputs/photographs.json) ・ [Pexels License](https://www.pexels.com/license/) ・ [Antonのライセンス](works/open-yard/fonts/OFL.txt)

## スクリーンショットと実装

| 対象 | 画面 | 実装 |
| --- | --- | --- |
| 閲覧専用の制作画面 | [PC](docs/screens/studio-1440.jpg) ・ [スマホ](docs/screens/studio-390.jpg) | [Next.jsのページ](studio/app/) ・ [工程の依存関係](tools/yard/queue.ts) |
| 部品ライブラリ | [PC](docs/screens/stock-1440.jpg) ・ [スマホ](docs/screens/stock-390.jpg) | [部品の正本](registry/v4/) ・ [検索と分類](studio/src/Gallery.tsx) |
| 時刻ボタン | [利用条件・引数型](docs/screens/slot-1440.jpg) ・ [操作中のスマホ](docs/screens/slot-live-390.jpg) | [動作見本](studio/src/Examples.tsx) |
| 完成サイト | [本体](studio/images/home-desktop.jpg) ・ [移動判定](studio/images/conflict-mobile.jpg) ・ [予定表](studio/images/plan-mobile.jpg) ・ [午後](studio/images/afternoon-desktop.jpg) | [ページの実装](registry/v4/pages/) ・ [コース比較](registry/v3.1/choices.ts) |
| 設計と検証 | [全体図](docs/screens/architecture-1440.jpg) ・ [部品構造](docs/screens/map-1440.jpg) ・ [再試行](docs/screens/validation-1440.jpg) | [単体で開けるHTML](studio/docs/architecture.html) ・ [画面比較](tools/next/compare.ts) |

## English

Portolan Studio is a personal project by Yuji Kasuga. Astra 6.3 designed a fictional open-studio event site from a brief and reference sites. I built three pages with Next.js and TypeScript, then extracted 43 components across 10 categories. [Try the site](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/), [explore the interactive examples](https://kasugayuji0716-art.github.io/portolan-studio/library/?demo=1) or [inspect the component dependencies](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#parts/VisitCard). The public demo uses recorded model decisions and requires no login.
