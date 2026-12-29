import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { themes, type Block } from '../core/model'
import { explain } from '../core/planner'
import { library, samples, scenery } from '../core/catalog'
import { artwork } from '../core/render'
import { Back, PartIcon } from './parts'
import type { Studio } from './useStudio'
function Editor({ s, index }: { s: Studio; index: number }) {
  const { job } = s
  const plan = job.plan
  const { block, action } = s.editor!
  const set = (block: Block) => s.setEditor({ block, action })
  const rename = (action: string) => s.setEditor({ block, action })
  const kind = block.kind
  const fixed = kind === 'hero' || kind === 'cta'
  const name = library[kind].name
  const modified = s.modified
  function changeItem(i: number, patch: Partial<Block['items'][number]>) {
    set({ ...block, items: block.items.map((item, j) => (i === j ? { ...item, ...patch } : item)) })
  }
  return (
    <div className="editform">
      <Back modified={modified} onClick={() => s.setEdit(undefined)} />
      <h2>
        <PartIcon kind={kind} />
        {name}を編集
      </h2>
      <p className="muted">
        {job.source === 'demo' ? explain(kind, job.brief) : library[kind].description}
      </p>
      <label>
        見出し
        <textarea
          rows={2}
          maxLength={80}
          value={block.title}
          onChange={(e) => set({ ...block, title: e.target.value })}
        />
      </label>
      <label>
        説明文
        <textarea
          rows={3}
          maxLength={220}
          value={block.body}
          onChange={(e) => set({ ...block, body: e.target.value })}
        />
      </label>
      {fixed && (
        <label>
          共通ボタンの文言
          <input value={action} maxLength={24} onChange={(e) => rename(e.target.value)} />
        </label>
      )}
      {block.items.map(({ label, text }, i) => (
        <div className="itemedit" key={i}>
          <div className="heading">
            <b>項目 {i + 1}</b>
            <button
              aria-label={`項目${i + 1}を外す`}
              className="icon"
              disabled={block.items.length === 1}
              onClick={() => set({ ...block, items: block.items.filter((_, j) => j !== i) })}
            >
              <X />
            </button>
          </div>
          <input
            aria-label={`項目${i + 1}の見出し`}
            maxLength={48}
            value={label}
            onChange={(e) => changeItem(i, { label: e.target.value })}
          />
          <textarea
            aria-label={`項目${i + 1}の説明`}
            rows={2}
            maxLength={120}
            value={text}
            onChange={(e) => changeItem(i, { text: e.target.value })}
          />
        </div>
      ))}
      {!fixed && block.items.length < 4 && (
        <button
          className="link"
          onClick={() => set({ ...block, items: [...block.items, { label: '', text: '' }] })}
        >
          <Plus />
          項目を追加
        </button>
      )}
      {!fixed && modified && <small>順序を変える前に変更を反映してください。</small>}
      {!fixed && (
        <div className="moves">
          <button
            className="secondary"
            disabled={modified || index === 1}
            onClick={() => s.move(index, index - 1)}
          >
            <ArrowUp />
            上へ
          </button>
          <button
            className="secondary"
            disabled={modified || index === plan.blocks.length - 2}
            onClick={() => s.move(index, index + 1)}
          >
            <ArrowDown />
            下へ
          </button>
          <button
            className="icon danger"
            disabled={modified}
            aria-label="ページから外す"
            title="ページから外す"
            onClick={() =>
              s.update(
                { ...plan, blocks: plan.blocks.filter((b) => b.kind !== kind) },
                name + 'を外しました',
              )
            }
          >
            <Trash2 />
          </button>
        </div>
      )}
      {!s.editedPlan && <small>見出し、ボタン、各項目は空欄にできません。</small>}
      <button className="primary full" disabled={!s.editedPlan || s.busy} onClick={s.applyEdit}>
        <Check />
        変更を反映
      </button>
    </div>
  )
}

export function Inspector({ s, about, parts }: { s: Studio; about: () => void; parts: () => void }) {
  const { job, draft, edit } = s
  const active = job.plan.blocks.findIndex((b) => b.kind === edit)
  return (
    <aside id="inspector" key={edit ?? 'outline'} className="inspector" aria-label="ページ編集">
      <button
        className="icon close mobile"
        aria-label="編集パネルを閉じる"
        onClick={() => s.setDrawer(false)}
      >
        <X />
      </button>
      {active >= 0 ? (
        <Editor s={s} key={edit} index={active} />
      ) : (
        <>
          <div className="brief">
            <div className="heading">
              <h2>
                <Sparkles className="accent" />
                構成アシスタント
              </h2>
              {import.meta.env.DEV ? (
                <select
                  className="mode"
                  aria-label="生成方式"
                  disabled={s.busy}
                  value={s.mode}
                  onChange={(e) =>
                    s.changeMode(
                      e.target.value === 'ollama'
                        ? 'ollama'
                        : e.target.value === 'apple'
                          ? 'apple'
                          : 'demo',
                    )
                  }
                >
                  <option value="demo">デモ</option>
                  <option value="apple">Mac 内 AI</option>
                  <option value="ollama">Ollama</option>
                </select>
              ) : (
                <button className="tag" onClick={about}>
                  デモ
                </button>
              )}
            </div>
            <div className="heading request">
              <label htmlFor="request">依頼内容</label>
              <label className="sample">
                サンプル
                <ChevronDown />
                <select
                  disabled={s.busy}
                  aria-label="サンプルを選択"
                  value=""
                  onChange={(e) => s.changeDraft(samples[Number(e.target.value)])}
                >
                  <option value="" disabled>
                    依頼を選択
                  </option>
                  {samples.map(({ name }, i) => (
                    <option key={i} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              id="request"
              placeholder="架空のイベントの内容や目的を入力"
              disabled={s.busy}
              maxLength={500}
              value={draft.request}
              onChange={(e) => s.changeDraft({ ...draft, request: e.target.value })}
            />
            <div className="heading">
              <b>ビジュアルテーマ</b>
            </div>
            <div className="themes">
              {themes.map((t) => (
                <button
                  key={t}
                  disabled={s.busy}
                  onClick={() => s.changeDraft({ ...draft, theme: t })}
                  aria-pressed={t === draft.theme}
                >
                  <span style={{ backgroundImage: `url("${artwork[t]}")` }}>
                    {draft.theme === t && <Check />}
                  </span>
                  {scenery[t].label}
                </button>
              ))}
            </div>
            <button className="primary full" disabled={s.busy} onClick={s.generate}>
              <Sparkles />
              {s.generating
                ? '生成中…'
                : s.error
                  ? '生成を再試行'
                  : job.source === 'recorded' && s.mode === 'demo'
                    ? 'デモで再生成'
                    : '構成を生成'}
            </button>
            {s.generating && (
              <button className="link cancel" onClick={s.cancel}>
                生成をキャンセル
              </button>
            )}
            {s.error && (
              <p className="error" role="alert">
                {s.error}
              </p>
            )}
            {s.pending && !s.generating ? (
              <div className="pending">
                再生成で編集中の構成を置換します。
                <button className="link" onClick={s.discard}>
                  元に戻す
                </button>
              </div>
            ) : (
              <p className="hint">
                {s.mode === 'demo'
                  ? job.source === 'recorded'
                    ? '表示中は保存済みの AI 案です'
                    : 'ルールベースのデモ・外部送信なし'
                  : s.mode === 'apple'
                    ? '端末内 LLM ・ Apple Foundation Models'
                    : 'ローカル LLM ・ Ollama 使用'}
              </p>
            )}
          </div>
          <div className="structure">
            <div className="heading">
              <h2>
                <Layers />
                ページ構成 <span className="count">{job.plan.blocks.length}</span>
              </h2>
              <button className="link" disabled={s.locked} onClick={parts}>
                <Plus />
                追加
              </button>
            </div>
            <div className="rows">
              {job.plan.blocks.map(({ kind }, i) => {
                const movable = i > 0 && i < job.plan.blocks.length - 1
                return (
                  <button
                    key={kind}
                    disabled={s.locked}
                    className="row"
                    draggable={movable && !s.locked}
                    onDragStart={(e) => e.dataTransfer.setData('application/x-portolan', String(i))}
                    onDragOver={(e) => movable && e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      s.move(Number(e.dataTransfer.getData('application/x-portolan')), i)
                    }}
                    onClick={() => s.setEdit(kind)}
                  >
                    <GripVertical className={movable ? 'drag' : 'invisible'} />
                    <PartIcon kind={kind} />
                    {library[kind].name}
                    <ChevronRight />
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </aside>
  )
}
