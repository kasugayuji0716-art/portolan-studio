import {ArrowLeft, ArrowRight, Footprints, Plus, Check} from 'lucide-react'
import { EventProvider,useEvent,type View } from './context'
import { canAdd,clock,fee,totals,travel,type Visit } from './plan'
import { YardHeader,YardFooter,PlanSheet,VisitDetails,FieldGuide } from './Site'

export function MorningWalk(){
 const {all,ops,selected,addCourse,setSheet,base,copy,image,openDetail,days}=useEvent()
 const route=['0-forge-1000','0-glass-1130'].map(id=>all.find(v=>v.id===id)!)
 const [first,last]=route
 const minutes=travel(first,last,ops)!
 const selectedAll=route.every(a=>selected.some(v=>v.id===a.id))
 const next=[...selected]
 let problem=''
 for(const v of route){
  if(next.some(item=>item.id===v.id))continue
  const issue=canAdd(next,v,ops)
  if(issue){problem=v.venue.craft+'の回を追加できません。'+issue.label+'。今のプランはそのままです。';break}
  next.push(v)
 }
 function stop(v:Visit){
  const word=copy(v.venue.id)
  return <article key={v.id} className="oy-visit">
   <img {...image(v.venue.id)} />
   <div><span>{v.venue.craft}　/　{v.venue.address}</span><time>{clock(v.start)} – {clock(v.end)}</time>
   <h2>{v.venue.name}</h2>
   <p>{word.detail}</p>
   <button className="oy-text" onClick={()=>openDetail(v.venue)}>手元の写真を見る<ArrowRight size={17}/></button></div>
  </article>
 }
 return <main className="oy-morning" id="intro">
 <section className="oy-route">
 <div><a href={base} className="oy-text"><ArrowLeft size={16}/>工房開放日のトップ</a>
 <p className="oy-route-legend">FIELD GUIDE　/　{days[first.day]}</p>
 <h1>鉄から、<br/>ガラスへ。</h1>
 <p>運河北の鍛造所から、高架下のガラス工房まで。午前中に火を使う二つの仕事を見比べるコースです。</p>
 <p className="oy-route-facts">{clock(first.start)} – {clock(last.end)}　/　徒歩{minutes}分　/　{fee(totals(route,ops).cost)}</p>
 {problem?<p role="status">{problem}</p>:null}
 <button className="oy-dark" onClick={()=>problem||selectedAll?setSheet(true):addCourse(route)}>{problem?'見学プランを確認':selectedAll?'追加済みのプランを開く':'このコースをプランに追加'}{problem||selectedAll?<Check size={18}/>:<Plus size={19}/>}</button>
 </div>
 <img {...image('forge-detail')} fetchPriority="high"/>
 </section>
 <section className="oy-section oy-journey" aria-label="見学順">
 {stop(first)}
 <div className="oy-route-leg">
 <strong><Footprints size={23}/>徒歩{minutes}分</strong>
 <p>運河を渡って高架下へ。{clock(first.end)}に出発すると、{clock(first.end+minutes)}に到着。<br/>次の回まで{last.start-first.end-minutes}分あるので、岸辺でひと休みできます。</p>
 </div>
 {stop(last)}
 <a href={base+'#program'} className="oy-dark">午後の工房を探す<ArrowRight size={18}/></a>
 </section></main>
}
export function Guide(props:View){
 return <EventProvider {...props}><div className="oy" id="start"><YardHeader/><MorningWalk/><FieldGuide/><YardFooter/><PlanSheet/><VisitDetails/></div></EventProvider>
}
