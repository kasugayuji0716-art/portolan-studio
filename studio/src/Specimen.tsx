'use client'
import { useReady } from '../Ready'
import { useState } from 'react'
import { Expand, MousePointerClick, ScanEye } from 'lucide-react'
import { Zoom } from './Zoom'
import { Example } from './Examples'
import { hasExample } from './demoIds'
import type { Sample } from './inventory'
import s from './library.module.css'

export function Specimen({ id, name, samples }: { id: string; name: string; samples: Sample[] }) {
  const ready = useReady()
  const [index, choose] = useState(0)
  const [zoom, enlarge] = useState(false)
  const [live, start] = useState(false)
  const active = samples[index]
  const label = name + '　' + active.label
  return (
    <section className={s.stageBox} aria-label="部品の見本">
      <div className={s.panelTitle}>
        <h2>プレビュー</h2>
        {hasExample(id) && (
          <button
            disabled={!ready}
            type="button"
            className={s.tryIt}
            aria-pressed={live}
            onClick={() => start(!live)}
          >
            {live ? (
              <>
                <ScanEye size={16} />
                実画面に戻る
              </>
            ) : (
              <>
                <MousePointerClick size={16} />
                動作を試す
              </>
            )}
          </button>
        )}
        {!live && (
          <button
            disabled={!ready}
            className="hit"
            aria-label="部品を拡大"
            onClick={() => enlarge(true)}
          >
            <Expand size={18} />
          </button>
        )}
      </div>
      <div className={s.mat} data-preview={id}>
        {live ? (
          <Example id={id} />
        ) : (
          <button
            disabled={!ready}
            type="button"
            aria-label="実画面を拡大"
            onClick={() => enlarge(true)}
          >
            <img src={active.file} alt={label} />
          </button>
        )}
      </div>
      {!live && samples.length > 1 && (
        <div className={s.variantList} role="group" aria-label="表示例">
          {samples.map((sample, i) => (
            <button
              disabled={!ready}
              key={sample.file}
              type="button"
              aria-pressed={i === index}
              onClick={() => choose(i)}
            >
              {sample.label}
            </button>
          ))}
        </div>
      )}
      <p className={s.sampleLabel}>
        {live
          ? 'この見本での操作は、完成サイトの予定に保存されません。'
          : '完成サイトをChromeで撮影。画像を押すと拡大できます。'}
      </p>
      {zoom && <Zoom src={active.file} alt={label} onClose={() => enlarge(false)} />}
    </section>
  )
}
