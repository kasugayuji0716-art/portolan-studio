# Portolan Studio ｜ AIサイトビルダー

## 日本語

Astra 6.3 が参考サイトと依頼から、工房を巡るイベントサイトを設計。Next.js と TypeScript で3ページを実装し、完成した画面を10カテゴリ・43部品に分解しました。実際の操作から、部品の依存関係、AIの判断、画面検証の結果までたどれます。

## English

Astra 6.3 designed a fictional open-studio event site from a brief and reference sites. I built three pages with Next.js and TypeScript, then extracted 43 components across 10 categories. Explore the working site, component dependencies, design decisions and browser tests.

## 掲載用リンク

| 用途 | リンク |
| --- | --- |
| デモの入口 | [制作画面と完成サイト](https://kasugayuji0716-art.github.io/portolan-studio/) |
| 匿名で操作 | [OPEN YARD](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/) ・ [追加の特集](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/afternoon/) |
| 判断と検証 | [制作記録](https://kasugayuji0716-art.github.io/portolan-studio/record/brief/) ・ [AIを使った範囲](https://kasugayuji0716-art.github.io/portolan-studio/record/design/) ・ [レイアウト検証](https://kasugayuji0716-art.github.io/portolan-studio/record/layout/) |
| UIコンポーネント | [10カテゴリ・43部品](https://kasugayuji0716-art.github.io/portolan-studio/library/) ・ [動作を試せる10部品](https://kasugayuji0716-art.github.io/portolan-studio/library/?demo=1) ・ [時刻ボタン](https://kasugayuji0716-art.github.io/portolan-studio/library/TimeSlot/) |
| 設計図 | [全体図](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html) ・ [部品のつながり](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#parts/VisitCard) ・ [データフロー](https://kasugayuji0716-art.github.io/portolan-studio/architecture.html#tech) |
| GitHub | [README](https://github.com/kasugayuji0716-art/portolan-studio#readme) ・ [Next.jsの実装](https://github.com/kasugayuji0716-art/portolan-studio/tree/main/studio/app) ・ [公開時の検証結果](https://github.com/kasugayuji0716-art/portolan-studio/blob/main/works/live.json) |
| 掲載用画像 | [制作画面PC](screens/studio-1440.jpg) ・ [スマホ](screens/studio-390.jpg) ・ [完成サイト](../studio/images/home-desktop.jpg) ・ [部品一覧](screens/stock-1440.jpg) ・ [部品構造](screens/map-1440.jpg) |

## 面談での実演

1. [工房一覧](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/#program) で土曜の金工10時とガラス10時45分を選びます。見学の時間が重ならなくても、徒歩の時間が7分足りないため、11時30分の回が提示されます。
2. [時刻ボタン](https://kasugayuji0716-art.github.io/portolan-studio/library/TimeSlot/) で「移動不足」と「動作を試す」を見せます。ボタンは見た目と選択を受け持ち、[見学カード](https://kasugayuji0716-art.github.io/portolan-studio/library/VisitCard/) が時刻の判定と候補の表示をつなぎます。
3. [追加依頼](https://kasugayuji0716-art.github.io/portolan-studio/record/campaign/) では、予算と時間で二軒を比較する機能を新設しました。部品を追加した理由と、開始条件を変えたときの差を確認できます。

制作記録は閲覧専用です。完成サイトと部品の見本はログイン不要で、予約や課金はありません。OPEN YARD は制作セッションの Astra 6.3 で開発しました。Codex CLI からの自動生成は別の架空例で検証しています。
