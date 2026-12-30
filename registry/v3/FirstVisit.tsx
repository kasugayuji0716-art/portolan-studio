import { useEvent } from './context'
import { ArrowUpRight } from 'lucide-react'

export function FirstVisit() {
  const { image } = useEvent()
  return (
    <section className="oy-first" id="courses">
      <img {...image('glass-detail')} loading="lazy" />
      <div>
        <span>FIELD GUIDE　/　初めての方へ</span>
        <h2>
          午前に巡る、
          <br />
          二つの工房。
        </h2>
        <p>土曜は金工からガラスへ。運河を渡る12分の道のりも含めて、午前中に二つの仕事場を見られます。</p>
        <a className="oy-dark" href="./guide/">
          巡り方を見る
          <ArrowUpRight size={19} />
        </a>
      </div>
    </section>
  )
}
