import type { Brief, Plan } from './model'

/** Prompts for human review. They describe omissions in the brief, not facts about the event. */
export function questionsFor(brief: Brief, plan: Plan) {
  const text = brief.request.normalize('NFKC')
  const questions: string[] = []
  for (const block of plan.blocks) {
    if (block.kind === 'schedule' && !/\d+月\d+日|\d+[-/]\d+/.test(text))
      questions.push('開催日はいつですか？ 日程と掲載する時刻を確認してください。')
    if (block.kind === 'pricing' && !/無料|\d+円/.test(text))
      questions.push('参加費はいくらですか？ 記載した料金は仮の金額です。')
    if (block.kind === 'access' && !/集合(?:場所|地点)?(?:は|:|=)\s*[^\s、,。]/.test(text))
      questions.push('集合場所はどこですか？ 交通案内も確認してください。')
  }
  return questions
}
