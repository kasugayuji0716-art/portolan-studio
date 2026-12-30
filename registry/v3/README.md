# Portolan Library 3　動作を含むReact部品

[OPEN YARD の完成時点](https://github.com/kasugayuji0716-art/portolan-studio/tree/8a5aff83ae6b1f88a343bc453043755ae2f7f3e6/works/open-yard/production) から、[Astra 6.3 が決めた境界](../../works/open-yard/inputs/division.json) で10個の部品を切り出しました。表示のまとまりだけで分けると、日程判定や選択中の状態がページごとに食い違います。そこで、操作の意味と守る条件を [台帳](index.json) に残し、部品全体から [状態](context.tsx) と [時刻の判定](plan.ts) を共有します。

| 実装 | 元にした考え方 | 再利用時の条件 |
| --- | --- | --- |
| [Poster](Poster.tsx) | 連続写真と固定の日付 | 先頭の写真は最初の工房に対応させる |
| [Schedule](Schedule.tsx) | 見学と体験の比較 | 表示する種類を変えても選択を保持する |
| [VisitCard](VisitCard.tsx) | 新設した徒歩の判定と代替案 | 先の予定を消さずに、前後に間に合う別の回を探す |
| [VisitDetails](VisitDetails.tsx) | 作業の細部を別の写真で読む | 詳細を閉じて元の工房に戻れる |
| [PlanSheet](PlanSheet.tsx) | 新設した持ち歩き用プラン | 二日分を分け、歩く時間や費用をテキストにも出す |
| [FirstVisit](FirstVisit.tsx) | 初参加者向けのコース紹介 | 単独で読めるもう一つのページへつなぐ |
| [MorningWalk](MorningWalk.tsx) | 新設した二軒の一括追加 | 片方だけ追加される状態を作らない |
| [FieldGuide](FieldGuide.tsx) | 会場案内と質問 | 概要は展開しなくても読める |
| [YardHeader](YardHeader.tsx) | 一覧への入口 | 訪問先に合わせてリンクを解決する |
| [YardFooter](YardFooter.tsx) | 注記とページ内の回遊 | 架空の作例であることを両ページに示す |

## 再構成の仕組み

[イベント本体](Site.tsx) と [午前コース](Guide.tsx) は5つの部品を共用します。`EventProvider` が工房一覧、実写へのパス、日程、保存領域を供給します。`Panel` と `Mark` は内部部品です。[CSS](yard.css) は文字、余白、色、画面幅に従う構造をセットで管理し、単独でコピーした部品の見た目は保証しません。React 19、Lucide React とローカルの写真・書体が必要です。この版は二日間・六工房のイベント専用で、特に午前コースの経路と文言はこの題材に固有です。

抽出処理は [TypeScriptの構文木](../../tools/yard/stock.ts) を読み、指定外の宣言、重複、欠落、循環依存を拒否します。審査済みのローカルソースが対象です。任意のWebページや外部コードを安全に実行する機能はありません。名前解決はこの作例の単純な関数宣言、名前付き import、JSX に限定し、型検査とブラウザ比較を併用します。

1. `npm run yard:extract` で完成実装から部品、共有ファイル、台帳をメモリ上に再生成し、保存版との全バイト一致を確認します。`--save` は新しい版の初回登録用で、既存のフォルダには書き込みません。
2. `npm run yard:compare` で分解前と部品から再構成した2ページを Chrome の5幅で読み、全画面PNGと初期HTML、CSSを比較します。ビルドの順序が変わるため、HTMLから実行用JSのファイル名だけを除外します。両経路で予定を追加し、移動時間を確認します。
3. [比較記録](../../works/open-yard/evidence/roundtrip.json) は同一環境・同一実行内の比較です。GPUの描画によって同じ文字の輪郭に差が出たため、比較時のみ Chrome の `--disable-gpu` を指定しています。OSや書体、Chromeが違う端末間の一致は求めません。

部品を増やす際は、依頼と参照先から不足を特定し、新しい動きを含むページを先に検証します。分解指示、依存関係、出典、テストを更新し、次の版として審査します。公開した固定版を閲覧中に書き換える経路はありません。
