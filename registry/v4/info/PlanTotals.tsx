export function PlanTotals({ count, walking, cost }: { count: number; walking: number; cost: string }) {
  return (
    <div className="oy-subtotal">
      <span>{count}件</span>
      <span>徒歩 {walking}分</span>
      <span>1名分 {cost}</span>
    </div>
  )
}
