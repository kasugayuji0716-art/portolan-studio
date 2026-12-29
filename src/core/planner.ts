import type { Block, Brief, Kind, Plan } from './model'

type Section = Exclude<Kind, 'hero' | 'cta'>
const sections: Record<Section, RegExp> = {
  highlights: /見どころ|見所|魅力|特徴|こだわり|ポイント|体験内容|おすすめ|ハイライト/g,
  schedule:
    /日程|スケジュール|タイムテーブル|流れ|行程|所要時間|開催日|開催時間|\d{1,2}月\d{1,2}日|\d{1,2}(?:時|:\d{2})|(?<!徒歩|バス|\d)\d{1,3}分/g,
  pricing: /料金|参加費|費用|価格|値段|金額|無料|[\d,]+円/g,
  access: /アクセス|行き方|集合(?:場所|地点)?|会場|開催場所|地図|最寄り駅/g,
  faq: /よくある(?:ご)?質問|質問|FAQ|Q&A|持ち物|服装|雨天|キャンセル/gi,
}
const reasons: Record<Kind, string> = {
  hero: '最初に体験のテーマと対象を伝えます。',
  highlights: '参加する楽しみを具体的に伝えます。',
  schedule: '当日の過ごし方と所要時間を示します。',
  pricing: '申し込みの前に予算を確認できます。',
  access: '集合場所と行き方を案内します。',
  faq: '参加前の疑問や不安を解消します。',
  cta: '内容を読んだ人を次の行動へ導きます。',
}

const customAction = /(?:CTA|ボタン)(?:の)?(?:文言|テキスト)?(?:は|に|を|:)?\s*「([^」\n]{1,24})」/i

// Button text such as 「空き日程を見る」 should not create a schedule section.
function content(brief: Brief) {
  return brief.request.normalize('NFKC').replace(customAction, '').trim()
}

export function explain(kind: Kind, brief: Brief): string {
  if (kind === 'hero' || kind === 'cta') return reasons[kind]
  const match = content(brief).match(sections[kind])?.[0]
  return match && match.length <= 15 ? `「${match}」に合わせ、${reasons[kind]}` : reasons[kind]
}

// Keep the requested order. Scan backwards so 「料金とFAQは不要」 excludes both.
function orderOf(request: string): Section[] {
  const mentions = (Object.keys(sections) as Section[])
    .flatMap((kind) =>
      Array.from(request.matchAll(sections[kind]), (m) => ({
        kind,
        start: m.index,
        end: m.index + m[0].length,
      })),
    )
    .sort((a, b) => a.start - b.start)
  const chosen = new Map<Section, { kind: Section; priority: number; index: number }>()
  const omitted = new Set<Section>()
  let omitGroup = false
  for (let i = mentions.length - 1; i >= 0; i--) {
    const { kind, start, end } = mentions[i]
    // An explicit heading controls position even if a time or price occurs earlier.
    if (chosen.has(kind) && /^\d/.test(request.slice(start, end))) {
      omitGroup = false
      continue
    }
    const suffix = request.slice(end, mentions[i + 1]?.start).trim()
    const prefix = request
      .slice(mentions[i - 1]?.end ?? 0, start)
      .split(/[。、,\n]/)
      .pop()!
    const directive = suffix.split(/[。、,\n]/)[0]
    omitGroup =
      (omitGroup && /^(?:と|や|・|および|\/)$/.test(suffix)) ||
      /不要|なし|無し|いらない|省[いくき略]|除[いくき外]|外[すし]|削除|載せない|入れない|表示しない/.test(
        directive,
      )
    if (omitGroup) omitted.add(kind)
    const position = prefix + directive
    const priority = /最初|冒頭|一番上|先頭|先に/.test(position)
      ? -1
      : /最後|末尾|一番下/.test(position)
        ? 1
        : 0
    if (!chosen.get(kind)?.priority) chosen.set(kind, { kind, priority, index: i })
  }
  const included = [...chosen.values()].filter(({ kind }) => !omitted.has(kind))
  if (included.length) {
    return included.sort((a, b) => a.priority - b.priority || a.index - b.index).map((e) => e.kind)
  }
  if (/(?:CTA|ボタン|ヒーロー)(?:だけ|のみ)/i.test(request)) return []
  return (['highlights', 'schedule', 'pricing'] as const).filter((kind) => !omitted.has(kind))
}

function actionFor(request: string): string {
  const custom = request.match(customAction)?.[1].trim()
  if (custom) return custom
  if (/資料請求|資料を請求/.test(request)) return '資料を請求'
  if (/問[い]?合[わ]?せ|相談/.test(request)) return '問い合わせる'
  if (/申[し]?込|応募/.test(request)) return '参加を申し込む'
  if (/購入|販売/.test(request)) return 'チケットを購入'
  if (/登録/.test(request)) return '参加登録する'
  if (/ツアー/.test(request)) return 'ツアーを予約'
  if (/クルーズ|帆船/.test(request)) return '乗船を予約'
  return '体験を予約'
}

function item(label: string, text: string) {
  return { label, text }
}

function audience(request: string) {
  if (/親子|家族|子ども連れ|子連れ/.test(request)) return '親子で'
  if (/ふたり|二人/.test(request)) return 'ふたりで'
  if (/友人|友達/.test(request)) return '友達と'
  if (/一人で|ひとりで|一人旅|ひとり旅/.test(request)) return 'ひとりで'
  return ''
}

function experience(request: string, name: string) {
  const guest = audience(request)
  if (/灯台/.test(request))
    return {
      title: '海と空のあいだ、\n灯台をめぐる。',
      body: `潮風を感じながら、${guest}灯台の秘密を探る。岬の案内人と歩く、小さな冒険です。`,
      highlights: [
        item('灯台の内部へ', 'らせん階段を上り、船を導く光の仕組みを間近で観察。'),
        item('岬からの大パノラマ', '展望台から島影を探して、潮風の中でひと休み。'),
        item('海辺の宝探し', '案内人と浜辺を歩き、貝殻や小さな生き物を見つけます。'),
      ],
      steps: ['岬の案内所で受付と地図の配布', '灯台の内部と展望台を見学', '浜辺を散策し、案内所で解散'],
      start: 600,
      minutes: 90,
      price: 2400,
      meeting: '岬の案内所',
      stop: '灯台口',
      closing: '次の休日は、岬へ。',
    }
  if (/焙煎|コーヒー|珈琲|coffee/i.test(request))
    return {
      title: '森の静けさと、\n焙煎の香り。',
      body: `緑に囲まれた小屋で、${guest}生豆から焙煎。自分の手で仕上げた一杯を、木漏れ日の下で。`,
      highlights: [
        item('生豆を選ぶ', '産地による香りの違いを比べ、お気に入りを探します。'),
        item('手網で焙煎', '豆のはぜる音を合図に、火加減を調整します。'),
        item('森で味わう', '挽きたての豆をドリップし、残りの豆はお土産に。'),
      ],
      steps: ['森の小屋で受付と豆の選定', '手網焙煎とドリップの実習', '試飲と豆の袋詰め'],
      start: 660,
      minutes: 120,
      price: 3600,
      meeting: 'こもれびの小屋',
      stop: '森の入口',
      closing: 'あなたの一杯を、森で。',
    }
  if (/クルーズ|帆船|クルージング|ヨット/.test(request))
    return {
      title: '夕陽を追って、\n帆をひらく。',
      body: `港を離れ、${guest}風の力で夕暮れの海へ。空と波が少しずつ色を変える、船上のひととき。`,
      highlights: [
        item('風をつかむ', 'クルーと一緒に大きな帆を上げ、湾の外へ出発。'),
        item('海の上の特等席', '遮るもののない水平線に、夕陽が沈む瞬間を見届けます。'),
        item('街の灯り', '帰りはデッキから、港の灯りが水面に揺れる景色を。'),
      ],
      steps: ['出航、桟橋から湾の外へ', 'クルーと帆上げに挑戦', '夕景を眺めながら帰港'],
      start: 990,
      minutes: 90,
      price: 4800,
      meeting: '夕凪港の第2桟橋',
      stop: '夕凪港',
      closing: '夕暮れの海で、会いましょう。',
    }

  // For an unfamiliar activity, prefer a quoted subject or a short noun phrase.
  const subject =
    request.match(/^「([^」\n]{1,24})」/)?.[1].trim() ??
    request
      .split(/[。、,!?\n]|の(?:サイト|ページ|LP)|を(?:紹介|開催|企画|宣伝|作成|作って)|向けに/i)[0]
      .replace(/^.*?(?:向けの|で参加できる|で楽しむ|で楽しめる)/, '')
      .trim()
  const topic =
    subject &&
    subject.length <= 24 &&
    !/ください|お願い|料金|見どころ|FAQ|予約|日程|追加|不要|なし/i.test(subject)
      ? subject
      : name
  return {
    title: guest ? `${guest}楽しむ、\n${topic}。` : topic,
    body: `${topic}の世界に触れる一日。初めての方も、案内人が準備からお手伝いします。`,
    highlights: [
      item('最初の一歩', `${topic}の楽しみ方を、案内人が紹介します。`),
      item('自分のペースで', '少人数のグループで、気になることはその場で質問できます。'),
      item('体験を振り返る', '見つけたことや感想を、参加者同士で交換します。'),
    ],
    steps: ['受付とオリエンテーション', `${topic}の体験`, '振り返りと質疑応答'],
    start: 600,
    minutes: 90,
    price: 3000,
    meeting: `${name} 受付`,
    stop: '中央広場',
    closing: '新しい体験を、一緒に。',
  }
}

function formatTime(total: number) {
  const hours = Math.floor(total / 60) % 24
  return `${total >= 1440 ? '翌' : ''}${String(hours).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function clockMinutes(clock: RegExpMatchArray) {
  const hour = clock[1] ? (Number(clock[2]) % 12) + (clock[1] === '午後' ? 12 : 0) : Number(clock[2])
  return 60 * hour + Number(clock[3] ?? clock[5] ?? (clock[4] ? 30 : 0))
}

function schedule(request: string, event: ReturnType<typeof experience>) {
  const clockPattern =
    /(?<!\d)(午前|午後)?([01]?\d|2[0-3])(?:時(?!間)(?:([0-5]?\d)分|(半))?|:([0-5]\d))/g
  const [clock, end] = request.matchAll(clockPattern)
  const start = clock ? clockMinutes(clock) : event.start
  let span = 0
  if (
    clock &&
    end &&
    /^\s*(?:~|〜|-|から)\s*$/.test(request.slice(clock.index + clock[0].length, end.index))
  ) {
    span = (clockMinutes(end) - start + 1440) % 1440
  } else {
    const duration = request
      .replace(clockPattern, ' ')
      .match(/(\d{1,2})時間(?:([0-5]?\d)分|(半))?|(?<!徒歩|バス|\d)(\d{1,3})分/)
    if (duration) {
      span = Number(duration[1] ?? 0) * 60 + Number(duration[2] ?? duration[4] ?? (duration[3] ? 30 : 0))
    }
  }
  const minutes = span >= 5 && span <= 720 ? span : event.minutes
  const date = request.match(/(?:\d{4}年)?\d{1,2}月\d{1,2}日/)?.[0]
  const buffer = Math.min(15, Math.round(minutes / 6))
  return {
    body: `${date ? date + ' ' : ''}${formatTime(start)}〜${formatTime(start + minutes)}（所要${minutes}分）`,
    items: event.steps.map((step, i) =>
      item(formatTime(start + [0, buffer, minutes - buffer][i]), step),
    ),
  }
}

function prices(request: string, fallback: number) {
  const yen = (n: number) => n.toLocaleString('ja-JP') + '円'
  const amounts = request.matchAll(
    /(?:(一般|大人|小学生|学生|子ども|こども|子供|親子(?:1組)?|1組|1名)(?:は|:|料金)?\s*)?(無料|\d{1,3}(?:,\d{3})+円|\d{1,8}円)/g,
  )
  const entries = Array.from(amounts, (m) =>
    item(m[1] ?? 'お一人', m[2] === '無料' ? '無料' : yen(Number(m[2].replace(/[,円]/g, '')))),
  )
  if (entries.length) return entries.slice(0, 4)
  if (/親子|家族|子ども|子供/.test(request))
    return [item('大人', yen(fallback)), item('子ども', yen(fallback / 2))]
  return [item('お一人', yen(fallback))]
}

function prepare(brief: Brief) {
  const name = brief.name.trim()
  const request = content(brief)
  const event = experience(request, name)
  const action = actionFor(brief.request.normalize('NFKC'))
  const meeting =
    request.match(/集合(?:場所|地点)?(?:は|:|=)\s*([^、,。\s]{1,32})/)?.[1] ?? event.meeting
  const blocks: Record<Kind, Block> = {
    hero: { kind: 'hero', title: event.title, body: event.body, items: [] },
    highlights: { kind: 'highlights', title: '体験の見どころ', body: '', items: event.highlights },
    schedule: { kind: 'schedule', title: '当日の流れ', ...schedule(request, event) },
    pricing: {
      kind: 'pricing',
      title: '参加料金',
      body: 'ガイド料と体験に必要な道具を含みます。',
      items: prices(request, event.price),
    },
    access: {
      kind: 'access',
      title: 'アクセス',
      body: '開始の10分前までにお集まりください。',
      items: [item('集合場所', meeting), item('行き方', `バス停「${event.stop}」から徒歩5分`)],
    },
    faq: {
      kind: 'faq',
      title: 'よくある質問',
      body: '',
      items: [
        item('持ち物はありますか？', '飲み物をお持ちのうえ、動きやすい服装でお越しください。'),
        item('雨天の場合は？', '荒天で中止する場合は、当日の朝までにご連絡します。'),
        item('キャンセルはできますか？', '前日までにお知らせください。日程の変更も承ります。'),
      ],
    },
    cta: {
      kind: 'cta',
      title: event.closing,
      body: 'ご希望の日程と人数をお知らせください。',
      items: [],
    },
  }
  return { request, name, action, blocks }
}

export function defaultBlock(kind: Kind, brief: Brief): Block {
  return prepare(brief).blocks[kind]
}

export function compose(brief: Brief): Plan {
  const { request, name, action, blocks } = prepare(brief)
  return {
    name,
    action,
    theme: brief.theme,
    blocks: [blocks.hero, ...orderOf(request).map((k) => blocks[k]), blocks.cta],
  }
}
