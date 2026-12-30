// All organizations, specifications, product names, prices and narratives in these briefs are fictional.
export const keys = ['sen', 'tohaku', 'cuepin'] as const
export type Brand = (typeof keys)[number]
export const pages = ['home', 'detail', 'more'] as const
export type Leaf = (typeof pages)[number]
export type Work = {
  id: string
  altPhoto: string
  name: string
  english: string
  type: string
  meta: string
  facts: [string, string][]
}
export type PageRequest = {
  path: string
  title: string
  intent: string
  data: string[]
  goals: string[]
}
export type Brief = {
  brand: Brand
  name: string
  jp: string
  sector: string
  audience: string
  request: string
  art: string
  references: { id: string; name: string; url: string; note: string }[]
  routes: Record<Leaf, PageRequest>
  items: Work[]
  faq: [string, string][]
  rates?: { solo: number; studio: number; seat: number; included: number; months: number }
}
const sample = (
  id: string,
  altPhoto: string,
  name: string,
  english: string,
  type: string,
  meta: string,
  ...facts: [string, string][]
): Work => ({ id, altPhoto, name, english, type, meta, facts })
export const briefs: Record<Brand, Brief> = {
  sen: {
    brand: 'sen',
    name: 'SENKEI',
    jp: '線景建築設計室',
    sector: '建築設計事務所',
    audience: '建築写真を見て、住宅の設計を依頼する相手を探している人。',
    request:
      '一枚の写真で仕事を覚えてもらいたい。住宅と文化施設を見比べて、外観の印象が室内の光や素材にどうつながるのか、設計意図を読める作品集がほしい。事務所の姿勢や相談の流れも伝えたい。',
    art: '風景を切り取る線。写真の余白を図面のように扱い、水平線、通し番号、細い活字で作品を渡り歩く。過剰な説明やカードの装飾は避ける。住宅と施設でラベル位置を揃える。',
    references: [
      {
        id: 'suppose',
        name: 'SUPPOSE DESIGN OFFICE',
        url: 'https://suppose.jp/',
        note: '作品一覧で物件名に短い設計の主題と素材・用途等の手がかりが付く。物件名と短い読み解きを対にする。',
      },
      {
        id: 'norm',
        name: 'Norm Architects',
        url: 'https://normcph.com/',
        note: '用途でプロジェクトをたどる入口と事務所紹介が独立している。用途が決まっている人の近道をつくる。',
      },
    ],
    items: [
      sample(
        'louvre',
        'slat',
        '雨陰の家',
        'House of Louvers',
        '住宅',
        '2026',
        ['面積', '162 ㎡'],
        ['主な素材', '木・コンクリート'],
        ['着眼点', '格子の間隔'],
      ),
      sample(
        'grove',
        'gable',
        '野の小屋',
        'Field Cabin',
        '住宅',
        '2025',
        ['面積', '54 ㎡'],
        ['主な素材', '板材・ガラス'],
        ['着眼点', '妻面の開口'],
      ),
      sample(
        'edge',
        'mat',
        '池際の間',
        'Pond Pavilion',
        '文化施設',
        '2024',
        ['面積', '94 ㎡'],
        ['主な素材', '木・左官'],
        ['着眼点', '軒の低さ'],
      ),
      sample(
        'cut',
        'joint',
        '水平窓の画廊',
        'Gallery in Section',
        '文化施設',
        '2023',
        ['面積', '282 ㎡'],
        ['主な素材', '打放しコンクリート'],
        ['着眼点', '窓と壁の深さ'],
      ),
    ],
    routes: {
      home: {
        path: '',
        title: '作品一覧',
        intent: '写真で惹きつけ、住宅・文化施設の4作品を探せる。',
        data: ['series', 'journal', 'index', 'switch'],
        goals: ['introduce', 'browse'],
      },
      detail: {
        path: 'works',
        title: '作品詳細',
        intent: '各作品ごとに大きな一枚と設計ノート・素材を対にし、次の作品へ。',
        data: ['item', 'journal', 'specifics', 'switch'],
        goals: ['subject', 'facts', 'continue'],
      },
      more: {
        path: 'studio',
        title: '設計室について',
        intent: '設計方針と相談の流れを伝えて一覧へ戻す。',
        data: ['heading', 'journal', 'questions', 'switch'],
        goals: ['orient', 'explain', 'answer', 'continue'],
      },
    },
    faq: [
      [
        '最初の相談には何が必要ですか。',
        '土地の資料がなくても構いません。好きな時間帯と、その時間にどんな過ごし方をしたいかを伺います。',
      ],
      [
        '計画はどのように進みますか。',
        '敷地を歩き、暮らしの場面をスケッチします。光の入り方を模型で確かめてから、間取りと素材を詰めます。',
      ],
      [
        '既存の建物も扱いますか。',
        '改修の相談も想定しています。残したい場所を決め、構造や寸法を調べてから計画します。',
      ],
    ],
  },
  tohaku: {
    brand: 'tohaku',
    name: 'TOHAKU',
    jp: '土白',
    sector: '陶器ブランド',
    audience: '毎日使う器を探す人。寸法の数字だけでは選びづらく、作り手や土の表情にも興味がある。',
    request:
      '食卓の写真から工房の手仕事までを、短い読み物のようにつないでほしい。器と花器を用途から探し、口当たりや手に取ったときの感覚もわかるように。気になるものは後で見返したい。販売はしない。',
    art: '生成りの紙、焼き色、明朝。大きな実写と小さな余韻の一枚、和文の句読点と欧文の見出しに間をとる。器の輪郭と写真の質感を優先し、作品番号と土の印を繰り返す。',
    references: [
      {
        id: 'hasami',
        name: 'HASAMI PORCELAIN',
        url: 'https://hasami-porcelain.com/',
        note: '製品の系統と使用シーンを別の入口にする。生活場面で入って、寸法で選べる二つの距離をつくる。',
      },
      {
        id: 'kinto',
        name: 'KINTO',
        url: 'https://kinto.co.jp/',
        note: '用途・形による選択と、シリーズによる選択が並存する。見た目の興味から実際の使い方へ移す。',
      },
    ],
    items: [
      sample(
        'bisque',
        'shelf',
        'しのぎ',
        'Shinogi',
        '飲む',
        '3,850円',
        ['容量', '220 ml'],
        ['寸法', '径 90 × 高 65 mm'],
        ['手ざわり', '指に掛かる面取り'],
      ),
      sample(
        'steep',
        'wheel',
        'たまり',
        'Tamari',
        '飲む',
        '4,180円',
        ['容量', '100 ml'],
        ['寸法', '径 68 × 高 57 mm'],
        ['手ざわり', '細かな砂の粒'],
      ),
      sample(
        'jar',
        'shelf',
        'しろかべ',
        'Shirokabe',
        '飾る',
        '6,600円',
        ['口径', '62 mm'],
        ['寸法', '幅 104 × 高 180 mm'],
        ['手ざわり', '光を散らす白い肌'],
      ),
      sample(
        'vessel',
        'wheel',
        'あかね',
        'Akane',
        '飾る',
        '5,500円',
        ['口径', '35 mm'],
        ['寸法', '径 126 × 高 153 mm'],
        ['手ざわり', '赤土のろくろ目'],
      ),
    ],
    routes: {
      home: {
        path: '',
        title: '器の一覧',
        intent: '暮らしの実写から始まり、飲む・飾るを切り替え、気になる器を保存する。',
        data: ['series', 'journal', 'index', 'switch'],
        goals: ['introduce', 'browse', 'explain'],
      },
      detail: {
        path: 'pieces',
        title: '器の詳細',
        intent: '一つの器を手に取る気分で用途や寸法を確かめ、次の器を見る。',
        data: ['item', 'journal', 'specifics', 'switch'],
        goals: ['subject', 'facts', 'continue'],
      },
      more: {
        path: 'kiln',
        title: '土と窯',
        intent: '土が器になる話と、手入れの方法を伝え、器選びに戻す。',
        data: ['heading', 'journal', 'questions', 'switch'],
        goals: ['orient', 'explain', 'answer', 'continue'],
      },
    },
    faq: [
      [
        '初めて使うときは。',
        'やわらかなスポンジで洗い、よく乾かします。ざらつきのある高台は、布を敷いて使うと食卓を傷つけにくくなります。',
      ],
      [
        '写真と同じ色になりますか。',
        '窯の中で火の当たる位置が少しずつ違うため、色や釉薬の流れに個体差が出ます。',
      ],
      ['しまうときの注意は。', '底までよく乾かしてから棚へ。器を重ねるときは薄い紙や布を一枚挟みます。'],
    ],
  },
  cuepin: {
    brand: 'cuepin',
    name: 'Cuepin',
    jp: 'キューピン',
    sector: 'クリエイティブ校正SaaS',
    audience:
      '制作会社のディレクター。何度も届く修正指示が、どの版のどの部分を指すのか確認するのに時間をとられている。',
    request:
      '海辺の旅行ポスターを使った校正の体験を見せたい。2件の指摘の位置を見つけ、初稿と修正版を比べ、確認してから承認記録を持ち帰れるように。人数別の料金もすぐ知りたい。登録も実際の契約も不要。',
    art: '青いピンを指先の案内にする。プロダクト画面を大きく、太い和文とコンパクトな欧文、海の色に少量の暖色。デモ内と外で、指摘番号と状態色を揃える。架空の導入数・評価・推薦、飾りの操作は不可。',
    references: [
      {
        id: 'pastel',
        name: 'Pastel',
        url: 'https://usepastel.com/',
        note: '画面上の位置とコメントをつなぎ、試用の導線を短くしている。実際に位置を指して注釈を読める表紙にする。',
      },
      {
        id: 'filestage',
        name: 'Filestage',
        url: 'https://filestage.io/',
        note: 'ファイルの版、指摘の解決、承認という一連の作業が順に提示される。順番を守る操作として具体化する。',
      },
    ],
    items: [],
    rates: { solo: 1200, studio: 4800, seat: 900, included: 5, months: 10 },
    routes: {
      home: {
        path: '',
        title: 'サービス紹介',
        intent: 'どこを直すかピンで一目で伝え、校正体験に導く。',
        data: ['teaser', 'process', 'questions', 'switch'],
        goals: ['introduce', 'steps', 'continue'],
      },
      detail: {
        path: 'review',
        title: 'ポスターの校正',
        intent: '2件の指摘と版を照合。修正版で解決してから承認、記録を保存。',
        data: ['proof', 'process', 'switch'],
        goals: ['review', 'continue'],
      },
      more: {
        path: 'pricing',
        title: '料金',
        intent: '編集者数と支払い周期で合計を確認し、2プランを比較してデモへ。',
        data: ['heading', 'rate', 'questions', 'switch'],
        goals: ['orient', 'estimate', 'compare', 'answer', 'continue'],
      },
    },
    faq: [
      [
        '確認だけの人も料金に含みますか？',
        'いいえ。編集を行うメンバーだけで計算します。ゲストとして内容を確認する人は人数に含めません。',
      ],
      [
        '年払いはどう計算しますか？',
        '月額の10か月分をまとめて支払う設定です。画面では年額の合計と、月払いを12か月続けた場合の差額を確認できます。',
      ],
      [
        'デモで制作物を送信しますか？',
        '体験用のポスターとコメントだけを使います。チェックした状態はこのブラウザに保存されます。実際の送信や契約はありません。',
      ],
    ],
  },
}
