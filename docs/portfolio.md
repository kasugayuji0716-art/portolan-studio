# Portolan Studio ｜ AIサイトビルダー

## 掲載文

**日本語**

Astra 6.3が架空の依頼から構成・写真・コピーを決めるサイトビルダー。Next.jsとTypeScriptで建築、陶器、校正サービスの3サイトを制作し、採用した構成と部品を次の制作に使えるライブラリへ戻します。

**English**

Portolan Studio uses Astra 6.3 to plan pages, select photos and write copy from a brief. Three working sites built with Next.js and TypeScript show how approved layouts and components can be reused across industries.

## 掲載先の候補

| 用途 | URL |
| --- | --- |
| メインリンク | [3サイトと制作記録](https://kasugayuji0716-art.github.io/portolan-studio/) |
| ソースと再現手順 | [README](https://github.com/kasugayuji0716-art/portolan-studio#readme) |
| 設計図 | [全体像](https://kasugayuji0716-art.github.io/portolan-studio/composition.html) ・ [技術者向けデータフロー](https://kasugayuji0716-art.github.io/portolan-studio/composition.html#data) |
| UIコンポーネント | [3件の共通操作](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#contexts) ・ [構成の再利用](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#layouts) ・ [既存43部品](https://kasugayuji0716-art.github.io/portolan-studio/library/) |
| 完成サイト | [SENKEI](https://kasugayuji0716-art.github.io/portolan-studio/sites/sen/) ・ [土白](https://kasugayuji0716-art.github.io/portolan-studio/sites/tohaku/) ・ [Cuepin](https://kasugayuji0716-art.github.io/portolan-studio/sites/cuepin/) |
| 採用の根拠 | [建築](https://kasugayuji0716-art.github.io/portolan-studio/design/sen/) ・ [陶器](https://kasugayuji0716-art.github.io/portolan-studio/design/tohaku/) ・ [校正](https://kasugayuji0716-art.github.io/portolan-studio/design/cuepin/) |
| 掲載画像 | [3サイトの一覧](screens/gallery-1440.jpg) ・ [スマホ](screens/gallery-390.jpg) ・ [制作記録](screens/decision-1440.jpg) ・ [部品](screens/patterns-1440.jpg) ・ [設計図](screens/series-diagram-1440.jpg) |

## 面談で実演するなら

1. [旅行ポスターの校正](https://kasugayuji0716-art.github.io/portolan-studio/sites/cuepin/review/) で、修正版の見出しと日付を確認。2件揃って初めて承認でき、テキストを保存できます。
2. [陶器の制作記録](https://kasugayuji0716-art.github.io/portolan-studio/design/tohaku/) で、画面幅を切り替えてA案とB案を比較。B案の選択によって二度登場する写真を、文章と一緒に変更した経緯を見せます。
3. [建築と陶器の比較](https://kasugayuji0716-art.github.io/portolan-studio/patterns/#layouts) で、同じ順序でも写真と行き先の見せ方が変わることを示します。

CLIでの生成は1案件1回です。実装と画面を見た修正は別途Astraの制作セッションで行いました。架空の素材を使う個人作品です。公開ページで生成・課金・予約・外部送信は行いません。

## 初期事例の実演

1. [工房一覧](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/#program) で土曜の金工10時とガラス10時45分を選びます。見学の時間が重ならなくても、徒歩の時間が7分足りないため、11時30分の回が提示されます。
2. [時刻ボタン](https://kasugayuji0716-art.github.io/portolan-studio/library/TimeSlot/) で「移動不足」と「動作を試す」を見せます。ボタンは見た目と選択を受け持ち、[見学カード](https://kasugayuji0716-art.github.io/portolan-studio/library/VisitCard/) が時刻の判定と候補の表示をつなぎます。
3. [追加依頼](https://kasugayuji0716-art.github.io/portolan-studio/record/campaign/) では、予算と時間で二軒を比較する機能を新設しました。部品を追加した理由と、開始条件を変えたときの差を確認できます。
