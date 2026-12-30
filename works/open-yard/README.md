# OPEN YARD 2030　灯町工房開放日

港見市灯町で6軒の工房を巡る架空イベント。最初に来場者がしたいことを決め、実際の使い方から部品の境界を定めます。実在の催事、会場、運営団体、予約サービスとの関係はありません。

## 検証する依頼

> 10時40分に金工が終わる。次の工房が10時45分でも、徒歩12分なら間に合わない。先に選んだ予定を残して、行ける時間を知りたい。

[架空の依頼](inputs/request.json) の確認事項に対し、[運営表](inputs/operations.json) の未確定区間を [確認回答](inputs/confirmation.json) で埋めます。[この制作セッションの Astra 6.3 が決めた構成・文言・判断理由](inputs/direction.json) と運営表を分離しました。数字を含む見学回と価格を描画するときは運営表を読みます。作例での撮影地や来場条件は創作です。

[燕三条 工場の祭典](https://kouba-fes.jp/) の一覧への入口と写真の連続、[RENEW の体験案内](https://renew-fukui.com/contents/#tour) の写真と参加形式、[初めての人向けの案内](https://renew-fukui.com/explore/) を観察しました。各サイトのコード・文章・写真・ロゴは持ち込まず、こちらで制作しています。以前の部品は [v2](../../registry/v2/README.md) の設計上の参考です。

## ページを設計し、実測する

| 参照先 | 役割 |
| --- | --- |
| [時刻の判定](production/plan.ts) | 同じ日に選んだ回を時刻で並べ、前後の回と移動時間を照合。時間の重複、移動不足、未確認、満席、同一工房を区別 |
| [一枚目の実装](production/Site.tsx) | 実写と見学時間の一覧、工房詳細、見学プラン、持ち歩けるテキスト出力 |
| [午前コース](production/Guide.tsx) | 同じデータと部品でコースを案内。予定に衝突するときは選択を保つ |
| [初回検査](evidence/before.json) | Chrome の幅768pxで写真上のリンクの高さが43.78px。基準は44px |
| [修正後](evidence/approved-layout.json) | 最小高を48pxに修正。2ページを320、390、768、1024、1440pxの5幅で確認 |

リポジトリ直下で `npm ci`、`npm run yard:draft`、`npm run yard:check`。検査は Google Chrome を使い実写をローカルから読み込みます。`npm run edition:serve` で [イベント](http://localhost:5178/open-yard/) と [コース](http://localhost:5178/open-yard/guide/) を開けます。

## 実行経路と素材

OPEN YARD の企画、コピー、実装と部品設計は、この制作セッションの `gpt-6.3-astra` が担当。画面を開いたときの時刻判定は TypeScript が実行し、閲覧者の予定をモデルに渡しません。[Codex CLI 経由で自動生成を実測した3回](../../editions/yoinagi/README.md) とは別の制作です。

- [実写13点とクレジット](inputs/photographs.json) は [Pexels License](https://www.pexels.com/license/) の下で使用。写真はイメージで、撮影者や写真の人物による推薦や参加を示すものではありません。
- 欧文見出しは [Anton](https://github.com/google/fonts/tree/main/ofl/anton)。[SIL Open Font License 1.1](fonts/OFL.txt) を同梱しています。
