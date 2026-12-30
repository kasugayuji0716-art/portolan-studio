// Operating conditions supplied by the fictional clients. Japanese local time, prices including tax.
export const lodging = {
  dates: ['2027-04-02', '2027-04-09', '2027-04-16', '2027-04-23', '2027-04-30'],
  questions: [
    [
      '別々の列車で到着する場合は？',
      'お迎えは一組につき一便です。先に到着する方は駅でお待ち合わせください。遅い方が20時42分着までの便に乗れる日をお選びください。',
    ],
    [
      '夜の食事はどうすればいいですか？',
      'お好きな夕食をお持ちください。宿で用意するスープとパンをご希望の方は、送迎と一緒に3日前までにお申し付けください。',
    ],
  ],
  station: '梢野駅',
  nightly: 36_000,
  supper: 3_600,
  services: [
    { arrive: '19:12', depart: '19:20', checkIn: '19:35' },
    { arrive: '20:42', depart: '20:50', checkIn: '21:05' },
    { arrive: '21:18', depart: null, checkIn: null },
  ],
  breakfast: '08:00',
  checkOut: '11:00',
  dropOff: '11:15',
} as const
export const supply = {
  initial: 12,
  repeat: 1,
  max: 60,
  freeFrom: 22_000,
  freight: 880,
  firstWeeks: 4,
  repeatWeeks: 2,
  questions: [
    [
      '初回に2型を6客ずつ注文できますか？',
      '初回の12客は一つの型ごとに数えます。別の型を初めて仕入れる場合も、その型を12客からお受けします。',
    ],
    [
      '補充すれば同じ色で揃いますか？',
      '同じ型でお作りしますが、窯の中の位置で釉薬の発色は少しずつ変わります。ご注文の前に、在庫と出荷日をご確認ください。',
    ],
  ],
  products: [
    {
      id: 'K-01',
      name: '面取り',
      en: 'Facet',
      image: 'bisque',
      ml: 220,
      serving: 160,
      usage: 'ドリップ',
      size: '径 90 × 高 65 mm',
      price: 1760,
      note: '面を削った厚手の白釉。指が掛かる大きな持ち手。',
    },
    {
      id: 'K-02',
      name: 'くびれ',
      en: 'Waist',
      image: 'steep',
      ml: 90,
      serving: 50,
      usage: 'エスプレッソ',
      size: '径 65 × 高 56 mm',
      price: 1430,
      note: '短い一杯に。小ぶりな口径と、重心の低い台座。',
    },
    {
      id: 'K-03',
      name: '丸小',
      en: 'Round',
      image: 'pale',
      ml: 150,
      serving: 110,
      usage: 'フラットホワイト',
      size: '径 80 × 高 58 mm',
      price: 1540,
      note: '内側の丸みがミルクを受ける。うす桃色の釉薬。',
    },
  ],
} as const
export const recruiting = {
  visits: ['2027-04-07', '2027-04-21'],
  start: '09:30',
  end: '10:15',
  capacity: 2,
  terms: [
    ['募集', '製造補助・正社員 1名'],
    ['給与', '月給23万円から'],
    ['勤務', '8:00〜17:00（休憩1時間）'],
    ['休日', '土曜・日曜'],
    ['環境', '熱と機械音あり。立ち仕事が中心'],
  ],
  periods: [
    {
      days: '01 — 30',
      task: '検品と記録',
      description:
        '前の日に仕上がった鍬を先輩と見比べます。形の違いに気づいたら、品番と一緒に検品帳へ。気づいたことを言葉にする練習からです。',
      ask: '検品で迷ったときは誰に聞けますか？',
    },
    {
      days: '31 — 60',
      task: '仕上げの補助',
      description:
        '仕上げを担当する先輩につき、品物の受け渡しと照合を手伝います。注文票を読んで、使う畑ごとの違いを覚えます。',
      ask: '仕上げの持ち場の音や暑さはどれくらいですか？',
    },
    {
      days: '61 — 90',
      task: '先輩と振り返る',
      description:
        '検品帳を一緒に開き、一人でできることと、もう一度教わりたいことを確かめます。次に担当する仕事はその人の習熟に合わせて決めます。',
      ask: '90日を過ぎた後、担当はどう決まりますか？',
    },
  ],
} as const
export const facts = { tomachi: lodging, kasane: supply, misakino: recruiting }
