# Portolan Parts 2.0.0

[完成した宿のページ](https://github.com/kasugayuji0716-art/portolan-studio/tree/960c9448f5f4b15be989e146617f868b8a7a79f9/editions/kasane) を、Astra 6.3 が [8部品に分解](../../editions/kasane/division/answer.json) しました。最初に一つのページとしてデザインを成立させた後で、再利用の単位を決めています。

| 部品 | 再利用の単位 | 差し替え項目 |
| --- | --- | ---: |
| [章別ナビゲーション](parts/section-navigation.html) | 横並びの案内と時刻付き目次 | 30 |
| [時間で巡る表紙](parts/scene-carousel.html) | 三景の写真、時刻、手動操作、和欧の見出し | 18 |
| [全景と近景の導入](parts/landscape-introduction.html) | 遠景と細部の写真を重ねた導入章 | 18 |
| [二項目の比較](parts/paired-comparison.html) | 同じ順序の仕様、金額、共通条件 | 39 |
| [夕景の二場面](parts/evening-story.html) | 濃い背景と大小の写真、二つの時刻 | 19 |
| [縦写真と朝の物語](parts/portrait-story.html) | 縦画と二つの時刻、次の案内 | 15 |
| [利用条件と補足案内](parts/visitor-information.html) | 一覧と、個別に開閉できる三つの補足 | 30 |
| [末尾の案内と注記](parts/site-footer.html) | ページ内の回遊と実在性の注記 | 19 |

## 正本と個別データ

[台帳](index.json) が部品ID、変更可能な項目、参考にした原則、守る条件、ページ内の依存関係、ハッシュを持ちます。[テンプレート](parts/) にHTML構造、[共通CSS](style.css) に配色・書体と画面幅に応じた配置、[組み立て指定](../../editions/kasane/composition.json) に個別の文章、時刻、写真のパスを保存しています。操作は [共通の小さなJS](../../tools/edition/runtime/reader.js) が担当します。写真の実体と出典は [作例](../../editions/kasane/brief.json) に残します。

`npm run edition:extract` は保存済みの2回の生成記録を照合し、[抽出処理](../../tools/edition/split.ts) と [部品化・再構成](../src/parts.ts) を実行します。188項目を戻してHTML、CSS、JS、実写の計13ファイルと、5幅の全画面PNGを比較します。[検証結果](../../editions/kasane/roundtrip.json) の画像ハッシュは検証環境での値です。異なるOSやフォント間の見え方の一致は求めません。

## 適用範囲

- 構造を保持したまま項目を差し替えて、不要な章を省略できます。リンク先のIDは同じ組み立ての中で解決する必要があります。
- この版では一つの部品を同じページに二度置けません。メニューの項目数、表紙の三景、二案の比較は固定です。別の形が必要なら完成ページの設計から新しい版を起こします。
- 入力で渡した文字はテキストとして扱います。時刻の表示と属性を同じ値で埋めます。写真はローカルで検査できる登録済みのものを指定します。文章や時刻間の意味の整合、代替テキストの妥当性は公開前の確認対象です。
- 独立リポジトリには分けず、この個人作品の中に独立して配布できるフォルダとして保存しています。アプリにUIを追加しなくても、台帳・テンプレート・CSSの組で読めます。
