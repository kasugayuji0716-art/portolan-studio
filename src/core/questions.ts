import { content, dateOf, meetingOf, pricesIn, customAction, timeOf, formatTime } from './facts'
import type { Block, Brief, Plan } from './model'

/** Prompts for human review. They describe omissions in the brief, not facts about the event. */
export function questionsFor(brief: Brief, plan: Plan) {
  const text = content(brief)
  const questions: string[] = []
  for (const block of plan.blocks) {
    if (block.kind === 'schedule' && !dateOf(text))
      questions.push('開催日はいつですか？ 日程と掲載する時刻を確認してください。')
    if (block.kind === 'pricing' && !pricesIn(text).length)
      questions.push('参加費はいくらですか？ 掲載する料金を確認してください。')
    if (block.kind === 'access' && !meetingOf(text))
      questions.push('集合場所はどこですか？ 交通案内も確認してください。')
  }
  return questions
}

type ReviewField = {
  kind: 'schedule' | 'pricing' | 'access' | 'cta'
  label: string
  value: string
  requested?: string
}

function lines(items: Block['items']) {
  return items.map((item) => item.label + ' ' + item.text).join('、')
}

// Surface concrete differences for a human. Missing data in the brief is
// handled separately by questionsFor, so a default is never cited as a request.
export function reviewFields(brief: Brief, plan: Plan) {
  const text = content(brief)
  const fields: ReviewField[] = []
  for (const { kind, body, items } of plan.blocks) {
    if (kind === 'pricing') {
      const value = lines(items)
      const requested = lines(pricesIn(text))
      fields.push({
        kind,
        label: '参加料金',
        value,
        requested: requested && value !== requested ? requested : undefined,
      })
    }
    if (kind === 'schedule') {
      const { start, minutes } = timeOf(text)
      const date = dateOf(text)
      const requested = [
        date,
        start === undefined ? undefined : formatTime(start),
        minutes === undefined ? undefined : '所要' + minutes + '分',
      ].filter((s): s is string => !!s)
      const value = body || lines(items)
      const normalized = value.normalize('NFKC')
      const shown = timeOf(normalized)
      const different =
        (date && dateOf(normalized) !== date) ||
        (start !== undefined && start !== shown.start) ||
        (minutes !== undefined && minutes !== shown.minutes)
      fields.push({ kind, label: '日時', value, requested: different ? requested.join(' ') : undefined })
    }
    if (kind === 'access') {
      const meeting = items.find((i) => i.label === '集合場所')
      const requested = meetingOf(text)
      fields.push({
        kind,
        label: meeting ? '集合場所' : 'アクセス',
        value: meeting?.text ?? lines(items),
        requested: requested !== meeting?.text ? requested : undefined,
      })
    }
    if (kind === 'cta') {
      const requested = brief.request.normalize('NFKC').match(customAction)?.[1].trim()
      fields.push({
        kind,
        label: 'ボタン',
        value: plan.action,
        requested: requested !== plan.action ? requested : undefined,
      })
    }
  }
  return fields
}

export function reviewFor(brief: Brief, plan: Plan) {
  return { fields: reviewFields(brief, plan), questions: questionsFor(brief, plan) }
}
