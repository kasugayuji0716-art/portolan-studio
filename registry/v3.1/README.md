# 追加部品　CourseCompare

[午後の特集ページ](https://kasugayuji0716-art.github.io/portolan-studio/open-yard/afternoon/) のために増えた1部品を配布します。[v3の正本](../v3/README.md) は固定し、追加部品と差分のCSSを別にしました。外部取得するときは `registry/v3` と `registry/v3.1` の相対位置を保ちます。

[追加依頼](../../works/afternoon/request.json) は「土曜の午後に90分、1名千円までで見学と体験を一つずつ」。[Astra 6.3 による判断](../../works/afternoon/answer.json) で写真・見出し・予算・時間枠・最初の並び順を決めます。これらは部品の外で持つため、同じ条件で出力を再検査できます。

- [台帳](index.json) が既存5部品の出所とファイルのハッシュ、新しい役割と守る条件を記録します。
- [比較部品](CourseCompare.tsx) は選択、詳細、保存を従来の状態と共有し、写真、時間、移動と到着後の余裕、合計金額を一覧にします。[追加CSS](compare.css) は元の色・寸法・書体を参照します。
- [候補計算](choices.ts) は対象日の空いている回を絞り、二つの回を開始順に組み合わせて、前後の時刻、移動、予算、区分を照合します。写真やコピーの変更だけで日程が変わることはありません。
- [保存前後の比較記録](../../works/afternoon/roundtrip.json) と [テスト](../../tests/feature.spec.ts) で、予算を変えた場合、満席、予定の衝突、依存不足を確認できます。

`npm run yard:feature-compare` は [運用に入れる前の完成版](../../works/afternoon/) とライブラリを照合し、5つの画面幅で並べ替え、追加、競合時の保持を検査します。
