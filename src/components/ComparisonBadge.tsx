import { fmt } from '../utils/metrics';
export function ComparisonBadge({value,unit='%'}:{value:number|null;unit?:string}) {
 if(value===null||!Number.isFinite(value))return <span className="caption">-</span>;
 const direction=value>0?'up':value<0?'down':'';
 return <span className={`comparison numeric ${direction}`}>{value>0?'+':''}{fmt(value,2)}{unit} {value>0?'▲':value<0?'▼':''}</span>;
}
export function RatioBadge({value,benchmark,digits=1}:{value:number|null;benchmark:number;digits?:number}) { return <span className={`ratio-tag numeric ${value!==null&&value>=benchmark?'above':''}`}>{value===null?'-':`${fmt(value,digits)}%`}</span>; }
