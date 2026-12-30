# 業種別の部品と依頼の対応

[依頼書](../../docs/clients.md)の目的に合わせて、Astra 6.3 の制作セッションで新規に設計したセクションです。共用部品の型と実装は [v4](../v4)、別の案件に持ち出せる条件は [v5](../v5/relations.ts) を参照します。

## 選定の手順

1. [依頼主と訪問者](../../works/commissions/clients.ts)を分け、解決すべき問いに、依頼主が示せる根拠を一つずつ添えます。数値を扱う業務条件は[別の原票](../../works/commissions/terms.ts)で管理します。
2. [提案](../../works/commissions/plans.json)の各ブロックは、参照する問いの番号、写真、部品 ID、採用理由を持ちます。構成案を作るときは、`npm run brief -- kasane` で条件と候補を確認できます。CLI や API に送信しません。
3. [カタログ](catalog.ts)には、役割、必要な写真点数、共用部品、先に表示する部品、利用条件を登録します。たとえば SupplyQuote は CupRange の選択と同じ品番を使います。[検査](contract.ts)では順序、写真と品番、根拠の欠落などを拒否します。文章が商売の実態に合うかは別途レビューが必要です。
4. [表示](Page.tsx)は登録済みの TypeScript 実装だけを使います。対応外の業務は新しい画面と[判定](rules.ts)を実装して追加します。任意の JSX や外部ページを実行する機能はありません。
5. [保存済みの画面](../../works/commissions/screens/)を部品集や制作デモで参照します。登録された見本は PC・スマホ・操作後と個別セクションの計18点です。

## 更新・固定

変更中の画面を確認する場合は `npm run brief -- --doc`、`npm run brief:register`、`npm run build` の順でローカルに反映します。見本を更新するときは `npm run brief:review -- --save` の検査と目視確認後に再登録します。最終ビルドで `npm run brief:review -- --match` を実行し、Chrome で再撮影した画像を比較します。

[台帳](index.json)には、実装・CSS・依頼・業務条件・提案・見本のファイル別 SHA-256 と部品の依存関係があります。公開用ビルドでは [固定版](../v6.lock.json) のコミットに含まれる台帳と対象ファイルを GitHub から読み、手元の内容がすべて一致した場合のみ出力します。照合処理は [stock.ts](../../tools/commissions/stock.ts) にあります。固定版が現在の提案と異なる間、公開用ビルドは停止します。
