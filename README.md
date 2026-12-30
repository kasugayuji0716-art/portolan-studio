# Portolan Studio

**Astra 6.3 が依頼からサイトを設計し、完成した実装を次の依頼に使える部品として残すシステム。** 春日裕次の個人制作です。

[**完成サイトを試す**](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/)　[制作画面](https://kasugayuji0716-art.github.io/portolan-studio/)　[設計図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html)　[技術者向けデータフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech)　[部品一覧](https://kasugayuji0716-art.github.io/portolan-studio/#library)　[再現手順](#run)　[公開時の検証結果](works/live.json)　[掲載用の紹介文](docs/portfolio.md)

[![Portolan Studioの制作画面。左に鍛造の実写を使った完成サイト、右に依頼とAstraの設計判断](docs/screens/studio-1440.jpg)](https://kasugayuji0716-art.github.io/portolan-studio/)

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
| 歩いて間に合うか | 未回答の所要時間では候補を確定しません。回答後はTypeScriptで予定の前後を計算します。[確認の記録](https://kasugayuji0716-art.github.io/portolan-studio/#studio/facts) ・ [判定処理](registry/v3/plan.ts) |
| 部品の境界をどこに置くか | まず2ページを完成させ、単独で守る動作を決めてから10部品を抽出しました。[分解指示](works/open-yard/inputs/division.json) ・ [React部品の正本](registry/v3/README.md) |
| 午前コースをそのまま使えるか | 固定コースでは複数の候補を比較できません。ヘッダー・詳細・予定表・開催概要・フッターを共用し、候補を検索して比較する部品を1つ加えました。[追加依頼](works/afternoon/request.json) ・ [設計回答](works/afternoon/answer.json) ・ [追加部品](registry/v3.1/README.md) |

2ページの実装をTypeScriptの構文木から分割し、実装・CSS・動作条件・依存先をGitHubに保存します。ライブラリはこのリポジトリ内で独立して配布しています。[基本版](https://github.com/kasugayuji0716-art/portolan-studio/tree/1c629092caaf08d1e908e41ca5e376f01ca1bdec/registry/v3) と [拡張版](https://github.com/kasugayuji0716-art/portolan-studio/tree/853d27bbe704b46e0b668ab0f2e751d59e0b4bce/registry/v3.1) はコミットで固定。公開ビルドではGitHubから計22ファイルを取得し、SHA-256と審査したローカル実装の一致を確認します。[取得記録](works/afternoon/github.json)

## AIを使った範囲

| 経路 | 実施したこと |
| --- | --- |
| OPEN YARD | 制作時の `gpt-6.3-astra` セッションが参考サイトを読み、構成・コピー・写真・実装・部品の分け方を設計。リポジトリに判断と実装を保存しました。 |
| Codex CLI 経由の実生成 | **別の架空例で3回**実行。宿のサイトを生成し、完成後に分け方を決め、保存した8部品のうち4部品を茶会に再利用しました。[依頼・モデル照合・生の回答](editions/yoinagi/README.md) |
| 新しい特集の自動生成 | [CLI接続](tools/yard/afternoon.ts) と [出力検査](tools/yard/proposal.ts) を実装。今回の特集は保存したセッション回答で検証しました。この特集用の追加推論は未実行です。 |
| 公開サイト | 保存済みの制作記録を表示し、見学回の判定・並べ替え・予定表出力はブラウザで実行します。閲覧者の入力でモデルを呼び出す機能はありません。 |

[新しい依頼の渡し方、部品の追加、参考サイトから構造を抽出する方法](docs/authoring.md)

## 失敗と再試行

[制作記録](https://kasugayuji0716-art.github.io/portolan-studio/#studio) は [9工程の実行ログ](works/trace.json) を読みます。保存済みの入力で、実際に起きた二つの停止を再現した検証記録です。

- 金工からガラス工房までの時間が未確認。回答後は依頼と構成案をそのまま使い、運営表の確認から再開しました。
- 幅768pxで写真上のリンクの高さが43.78px。今回の検査基準44pxを満たすよう最小高を48pxにし、画面検査から再開しました。[修正前](works/open-yard/evidence/before.json) ・ [修正後](works/open-yard/evidence/approved-layout.json)
- 別の操作テストで、詳細を閉じた後にキーボードの操作位置が戻らない問題も見つかりました。[共有パネルを修正](registry/v3/Panel.tsx) して部品の版を更新し、再検査しました。

検査後の23ファイルと入力を [承認記録](works/approved.json) に固定します。ビルドの途中で差が出れば配布を止めます。ハッシュによる同一性の確認で、第三者による承認の電子署名はありません。

<a id="run"></a>

## ローカルで再現する

Node.js 22.13以上とGoogle Chromeを使います。検証環境はNode.js 24.1.0、npm 11.3.0、macOS上のChromeです。依存関係のインストール後、通常ビルドと検査にはGitHubトークン、APIキー、Codexのログインは不要です。

```sh
git clone https://github.com/kasugayuji0716-art/portolan-studio.git
cd portolan-studio
npm ci
npm test
npm run build
npm run e2e
npm run yard:surfaces
npm run preview
```

[ローカル表示](http://localhost:4184/) は `release/` を配信します。手動のプレビューとE2Eは同じポートを使うため、上記の順で実行します。

| コマンド | 確認する内容 |
| --- | --- |
| `npm run yard:run` | 運営表の未確認、初回のCSS、修正と再試行、3ページの再構成を最初から再現。結果は `.artifacts/v5/` に分離 |
| `npm run yard:compare` ・ `npm run yard:feature-compare` | 分解前後の実装と画面を検査。[本体と午前](works/open-yard/evidence/roundtrip.json) ・ [午後](works/afternoon/roundtrip.json) |
| `npm run edition:rebuild` | CLIの保存済み回答で宿と茶会を再構成。追加推論なし |
| `npm run build:public` | 自分のリポジトリに保存した外部の固定版を取得して照合し、公開用ファイルを生成。GitHubへの書き込みなし |
| `npm run verify:live` ・ `npm run e2e:live` | 公開済みの配信ファイルとの一致と、PC・スマホ幅の操作を検査。上記の公開URLに接続 |

## テストと制約

- [Vitest](tests/) の109件は初期版を含む合計です。見学回のテストでは、全36回から選ぶ2件・3件の組み合わせ7,770通りを別の判定実装と照合します。
- [Chromeの操作テスト](studio/e2e/portfolio.spec.ts) は8シナリオをPC・スマホ幅で計16件。満席、提案、時間変更、復元、別タブ、端末保存不可、ファイル出力、設計図の切り替えを含みます。
- 3ページを320、390、768、1024、1440pxで開き、分解前後で全画面PNGを15組比較します。比較時には同じChromeでGPU描画を無効にします。[制作画面と設計図の検査](works/surfaces.json) は26状態・18幅。スマホはChromeの端末エミュレーションで、実機や全ブラウザでの一致は未検証です。
- 時刻・料金・空席は架空の固定データです。徒歩は工房間の片道分数で、駅からの往復、混雑、休憩を含みません。2日間・6工房を前提にした実装です。同時編集の競合解決、実予約、決済、運営用の認証基盤はありません。
- [燕三条 工場の祭典](https://kouba-fes.jp/) と [RENEW](https://renew-fukui.com/contents/#tour) の公開ページで導線を観察しました。実装・文章は独自です。[実写13点の出典](works/open-yard/inputs/photographs.json) ・ [Pexels License](https://www.pexels.com/license/) ・ [Antonのライセンス](works/open-yard/fonts/OFL.txt)

## スクリーンショットと実装

| 対象 | 画面 | 実装 |
| --- | --- | --- |
| 閲覧専用の制作画面 | [PC](docs/screens/studio-1440.jpg) ・ [スマホ](docs/screens/studio-390.jpg) | [React画面](studio/src/) |
| 再試行と部品の保存 | [検査記録](docs/screens/validation-1440.jpg) ・ [ライブラリ](docs/screens/stock-1440.jpg) | [処理の依存関係](tools/yard/queue.ts) ・ [部品抽出](tools/yard/stock.ts) |
| 完成したサイト | [本体](studio/images/home-desktop.jpg) ・ [移動判定](studio/images/conflict-mobile.jpg) ・ [予定表](studio/images/plan-mobile.jpg) ・ [午後](studio/images/afternoon-desktop.jpg) | [ページの実装](works/open-yard/README.md) ・ [コース比較](registry/v3.1/choices.ts) |
| 設計図 | [一般向け](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html) ・ [技術者向け](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech) | [単体で開けるHTML](studio/docs/architecture.html) |

## English

Portolan Studio is a personal project by Yuji Kasuga. Astra 6.3 designed a fictional open-studio event site. The system extracted ten React components from the finished pages, reused five for a follow-up brief and added a course comparison feature. Visitors can try the site anonymously and inspect the recorded design decisions, dependencies and browser checks.
