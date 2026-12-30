# CLI 連携を検証した別の架空例

この茶会案内は、実際にログイン済みの Codex CLI で動かした3回の生成のうち3回目です。OPEN YARD の生成記録とは独立しています。

| 実行 | 入力 | 出力 |
| --- | --- | --- |
| 1 | [宿の依頼](../kasane/brief.json) | [HTML・CSSとデザイン判断](../kasane/run/answer.json) ・ [実行記録](../kasane/run/receipt.json) |
| 2 | [検査・調整した完成ページ](../kasane/README.md) | [部品の分け方](../kasane/division/answer.json) ・ [実行記録](../kasane/division/receipt.json) |
| 3 | [茶会の依頼](brief.json) と [外部の部品台帳](https://github.com/kasugayuji0716-art/portolan-studio/tree/9f84e24d6d8438aae2cbe7ac5bc3d1d28b25194a/registry/v2) | [採用部品と変更指示](run/answer.json) ・ [実行記録](run/receipt.json) |

3回とも指定モデルは `gpt-6.3-astra`。呼び出しごとに入力・出力形式・回答の SHA-256 と CLI バナーのモデル名照合結果を保存しました。処理系の記録であり、第三者による署名ではありません。

`npm run edition:rebuild` は手元の固定版、`npm run edition:rebuild -- --github` は GitHub から同じ版を取得します。どちらも追加推論なしで [元の組み立て指定](../kasane/composition.json) に対する [変更後の組み立て指定](composition.json) を再現し、[出力の記録](proof.json) と照合します。元の8部品から4部品を使用。受け取った102件の指定のうち、実際に値が変わったのは97件です。写真は [宿の素材一覧](../kasane/brief.json) を共用します。

`npm run edition:serve` の [宿](http://localhost:5178/kasane/) と [茶会](http://localhost:5178/yoinagi/) で出力を確認できます。
