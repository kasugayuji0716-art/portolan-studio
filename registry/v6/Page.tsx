'use client'
import type { Commission } from '../../works/commissions/clients'
import { useReady } from '../../studio/Ready'
import type { Plan } from './contract'
import { Tomachi } from './Tomachi'
import { Kasane } from './Kasane'
import { Misakino } from './Misakino'
const sites = { tomachi: Tomachi, kasane: Kasane, misakino: Misakino }
export function CommissionPage({ id, plan }: { id: Commission; plan: Plan }) {
  const ready = useReady()
  const Site = sites[id]
  return (
    <div className="commission" data-ready={ready}>
      <a className="skip" href="#content">
        本文へ
      </a>
      <Site plan={plan} />
    </div>
  )
}
