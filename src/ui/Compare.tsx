import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  Clock3,
  FileJson,
  MessageSquareText,
  SlidersHorizontal,
} from 'lucide-react'
import { library, repo } from '../core/catalog'
import { assemble, recordingSchema, type Recording } from '../core/proposal'
import { compose } from '../core/planner'
import { artwork, documentFor } from '../core/render'
import captures from '../core/recordings.json'
import { Canvas } from './parts'
import type { Studio } from './useStudio'
import './compare.css'

const examples = captures.map((item) => recordingSchema.parse(item))
const topics = ['灯台見学', 'コーヒー焙煎', '帆船クルーズ', '万華鏡づくり']

function Decision({
  label,
  proposed,
  accepted,
  reason,
}: {
  label: string
  proposed: string
  accepted: string
  reason: string
}) {
  const changed = proposed !== accepted
  return (
    <div className="decision">
      <div className="heading">
        <h3>{label}</h3>
        <span className={'badge ' + (changed ? 'ready' : 'done')}>
          {changed ? '依頼を優先' : '提案どおり'}
        </span>
      </div>
      <dl>
        <dt>AI の提案</dt>
        <dd>{proposed || 'なし'}</dd>
        <dt>採用結果</dt>
        <dd>{accepted || 'なし'}</dd>
      </dl>
      {changed && <p>{reason}</p>}
    </div>
  )
}
export function RecordingData({ recording }: { recording: Recording }) {
  return (
    <details className="recording-data">
      <summary>
        <FileJson />
        生成時の入力・出力を見る
        <ChevronDown />
      </summary>
      <p>Apple Foundation Models の端末内モデルを使用。所要時間はこの1回の実測値です。</p>
      <pre tabIndex={0}>{JSON.stringify(recording, null, 2)}</pre>
    </details>
  )
}
export function Compare({ s, builder }: { s: Studio; builder: () => void }) {
  const [selection, select] = useState(() =>
    Math.max(
      0,
      examples.findIndex((r) => s.job.recording?.capturedAt === r.capturedAt),
    ),
  )
  const [ai, showAi] = useState(true)
  const recording = examples[selection]
  const { brief, proposal } = recording
  const plan = assemble(brief, proposal)
  const demo = compose(brief)
  const preview = ai ? plan : demo
  const labels = plan.blocks.slice(1, -1).map((block) => library[block.kind].name)
  return (
    <div className="page comparison">
      <div className="pagehead">
        <div>
          <h1>AI の生成例を比較</h1>
          <p>
            Mac
            の端末内モデルで生成した4件の記録です。この画面では保存済みの出力を使い、推論や外部送信は行いません。
          </p>
        </div>
        <a href={repo + '#local-ai'} className="link" target="_blank" rel="noreferrer">
          実機で再現する
          <ArrowUpRight />
        </a>
      </div>
      <div className="case-choices" role="group" aria-label="制作依頼を選択">
        {examples.map(({ brief }, index) => (
          <button key={brief.name} aria-pressed={index === selection} onClick={() => select(index)}>
            <img src={artwork[brief.theme]} alt="" />
            <span>
              {topics[index]}
              <small>{brief.name}</small>
            </span>
            {index === selection && <Check />}
          </button>
        ))}
      </div>
      <div className="panel compare-request">
        <MessageSquareText />
        <div>
          <h2>制作依頼</h2>
          <p>{brief.request}</p>
        </div>
        <span title="この例の生成にかかった時間">
          <Clock3 />
          実測 {(recording.elapsedMs / 1000).toFixed(2)} 秒
        </span>
      </div>
      <div className="compare-grid">
        <section className="panel compare-output">
          <div className="heading">
            <h2>完成イメージ</h2>
            <div className="toggle" role="group" aria-label="プレビューの生成方法">
              <button aria-pressed={ai} onClick={() => showAi(true)}>
                <Bot />
                AI 案
              </button>
              <button aria-pressed={!ai} onClick={() => showAi(false)}>
                <SlidersHorizontal />
                ルールのみ
              </button>
            </div>
          </div>
          <div className="example-canvas">
            <Canvas html={documentFor(preview)} width={1200} />
          </div>
          <p className="preview-caption">
            {ai
              ? 'AI の文案と依頼の指定を組み合わせたページです。'
              : '同じ依頼を公開デモのルールだけで組み立てたページです。'}
          </p>
          <div className="example-actions">
            {s.pending ? (
              <button className="secondary" disabled={s.busy} onClick={builder}>
                編集中の内容を確認
              </button>
            ) : (
              <>
                <span>今のページは版履歴に残ります。</span>
                <button
                  className="primary"
                  disabled={s.locked}
                  onClick={() => {
                    s.loadExample(recording, ai)
                    builder()
                  }}
                >
                  {ai ? 'この AI 案を編集' : 'ルールの案を編集'}
                  <ArrowRight />
                </button>
              </>
            )}
          </div>
        </section>
        <section className="panel decisions" key={recording.capturedAt}>
          <h2>AI の提案を依頼と照合</h2>
          <p>AI が選んだ部品とボタン文言に、依頼文で読み取れた指定を反映します。</p>
          <Decision
            label="部品の選定と順序"
            proposed={proposal.sections.join('、')}
            accepted={labels.join('、')}
            reason="依頼で指定された部品を、指定の順番で並べました。"
          />
          <Decision
            label="ボタンの文言"
            proposed={proposal.action}
            accepted={plan.action}
            reason="依頼文の目的や、明示された文言を優先しました。"
          />
          <div className="copy-diff">
            <h3>見出しの違い</h3>
            <dl>
              <dt>AI 案</dt>
              <dd>{plan.blocks[0].title}</dd>
              <dt>ルール</dt>
              <dd>{demo.blocks[0].title.replaceAll('\n', '')}</dd>
            </dl>
          </div>
          <RecordingData recording={recording} />
        </section>
      </div>
      <p className="compare-note">
        AI
        は見出し・紹介文・見どころ・締めの言葉を提案します。日時・料金・集合場所は依頼から抽出し、未指定の値には架空の例を使います。
      </p>
    </div>
  )
}
