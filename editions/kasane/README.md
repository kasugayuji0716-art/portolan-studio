# 汐重ね

汐待浦にある二室だけの架空の宿。宿に到着してから、翌朝に障子を開けるまでを一枚のページにしました。公開前の部品分解の基準として、この完成版を保存しています。実在の場所、施設、料金とは関係ありません。

## 生成の出所

- [依頼と参考観察、実写10点の個別出典](brief.json)。[Azumi Setoda](https://azumi.co/ja/setoda/) の土地と滞在のつなぎ方、[瀬戸内リトリート 青凪](https://setouchi.by-onko-chishin.com/) の写真内の余白を観察。意匠、文章、写真、コードは両サイトから取得していません。台帳 [v1](../../registry/v1/library.json) の構造を設計の手掛かりとして渡しました。
- [受け取った回答](run/answer.json) と [実行記録](run/receipt.json)。Codex CLI のモデル表記と出力を記録しました。ハッシュはファイルの同一性を確認するもので、提供者による署名ではありません。認証情報、端末情報、個人の会話、CLI の生ログは含めていません。
- [初稿の検査](run/layout.json) でフッターの「翌朝」が幅28px。スマホには見出しの末尾だけが残りました。[追加の CSS](refinement.css) でリンク幅、折り返し、写真上のコントラスト等を調整しました。Astra 6.3 の制作セッションによる追加実装です。初稿の文、写真選び、HTML 構造をそのまま使いました。
- 写真は [Pexels License](https://www.pexels.com/license/) の下で利用。架空の宿の宣伝にモデルや撮影者が関与したものではありません。写真の撮影地は複数です。撮影者と素材の URL は [brief.json](brief.json) に記載しています。

## ローカルで比較する

リポジトリ直下で `npm ci`、`npm run edition:finish`、`npm run edition:check` の順に実行します。検査には Google Chrome が必要です。`npm run edition:serve` で [初稿](http://localhost:5178/draft/) と [完成版](http://localhost:5178/kasane/) を開けます。これらの操作に追加の推論はありません。
