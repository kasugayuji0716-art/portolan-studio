import type { Brief } from './model'

export const customAction =
  /(?:CTA|ボタン)(?:の)?(?:文言|テキスト)?(?:は|に|を|:)?\s*「([^」\n]{1,24})」/i

// Keep the same source for component selection, display, and approval questions.
// Removing the CTA prevents a caption like 「空き日程を見る」 from creating a schedule.
export function content(brief: Brief) {
  const text = brief.request.normalize('NFKC').replace(customAction, '').trim()
  return text.replace(
    /(?:駐車場?|駐輪場?|送迎|キャンセル|送料|交通費|バス代|レンタル|託児)(?:料金|代|料)?\s*(?:は|が|:)?\s*(?:無料|[\d,]+\s*円)|無料(?=の?(?:駐車|駐輪|送迎|キャンセル|レンタル|託児))/g,
    ' ',
  )
}

// Month/day alone uses a leap year so February 29 is a valid recurring event.
export const datePattern =
  /(?<![\d./-])(?:(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日|(?:(\d{4})\/)?(\d{1,2})\/(\d{1,2})|(\d{4})-(\d{1,2})-(\d{1,2}))(?:(?<=日)|(?!\d))/g
export function dateOf(text: string) {
  const match = Array.from(text.matchAll(datePattern))[0]
  if (!match) return
  const year = match[1] ?? match[4] ?? match[7]
  const month = Number(match[2] ?? match[5] ?? match[8])
  const day = Number(match[3] ?? match[6] ?? match[9])
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > new Date(Date.UTC(Number(year ?? 2000), month, 0)).getUTCDate()
  )
    return
  return (year ? year + '年' : '') + month + '月' + day + '日'
}

export function meetingOf(text: string) {
  const found = text.match(/集合(?:場所|地点)?\s*(?:は|:|=)\s*([^、,。\s]{1,32})/)?.[1]
  return found && !/^(?:未定|調整中|未確定|要確認|後日|決まっていない)/.test(found) ? found : undefined
}
export function pricesIn(text: string) {
  const prices = text.matchAll(
    /(?<!\d)(?:(一般|大人|小学生|学生|子ども|こども|子供|親子(?:1組)?|1組|1名)(?:は|:|料金)?\s*)?(?:税込[み]?\s*)?(無料|(?:\d{1,3}(?:,\d{3}){1,2}|\d{1,8})\s*円)/g,
  )
  return Array.from(prices, (match) => ({
    label: match[1] ?? 'お一人',
    text:
      match[2] === '無料'
        ? '無料'
        : Number(match[2].replace(/[,\s円]/g, '')).toLocaleString('ja-JP') + '円',
  })).slice(0, 4)
}

function clockMinutes(clock: RegExpMatchArray, period = clock[1]) {
  const hour = period ? (Number(clock[2]) % 12) + (period === '午後' ? 12 : 0) : Number(clock[2])
  return 60 * hour + Number(clock[3] ?? clock[5] ?? (clock[4] ? 30 : 0))
}

export function timeOf(text: string) {
  const pattern =
    /(?<!\d)(午前|午後)?\s*([01]?\d|2[0-3])(?:時(?!間)(?:([0-5]?\d)分|(半))?|:([0-5]\d)(?!\d))/g
  const [clock, end] = text.matchAll(pattern)
  const start = clock ? clockMinutes(clock) : undefined
  let span = 0
  if (
    clock &&
    end &&
    /^\s*(?:~|〜|–|-|から)\s*$/.test(text.slice(clock.index + clock[0].length, end.index))
  ) {
    // 午後1時から2時 generally shares the period. Keep explicit 24-hour ranges intact.
    const period = end[1] ?? (clock[1] === '午後' && Number(end[2]) <= 11 ? '午後' : undefined)
    span = (clockMinutes(end, period) - clockMinutes(clock) + 1440) % 1440
  } else {
    const duration = text
      .replace(pattern, ' ')
      .match(/(\d{1,2})時間(?:([0-5]?\d)分|(半))?|(?<!徒歩|バス|\d)(\d{1,3})分/)
    if (duration)
      span = Number(duration[1] ?? 0) * 60 + Number(duration[2] ?? duration[4] ?? (duration[3] ? 30 : 0))
  }
  return { start, minutes: span >= 5 && span <= 720 ? span : undefined }
}

export function formatTime(total: number) {
  const hours = Math.floor(total / 60) % 24
  return `${total >= 1440 ? '翌' : ''}${String(hours).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
