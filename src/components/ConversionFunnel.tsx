import { ArrowDownOutlined } from '@ant-design/icons';
import type { Summary } from '../types';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import { fmt } from '../utils/metrics';
export const stages=[{key:'visitPeople',label:'到访人数',unit:'人'},{key:'subscriptionUnits',label:'认购套数',unit:'套'},{key:'contracts',label:'签约套数',unit:'套'}] as const;
interface ConversionFunnelProps {summary:Summary;selected?:ConversionStageKey|null;onSelect?:(key:ConversionStageKey|null)=>void;focus?:boolean;compact?:boolean;}
export function ConversionFunnel({summary,selected,onSelect,focus=true,compact=false}:ConversionFunnelProps){
 return <div className={`${onSelect?'':'funnel-static'} ${compact?'funnel-compact':''}`}><h3 className="mb-3">客户转化漏斗</h3>{focus&&<div className="focus-strip">重点关注：到访→签约 <strong className="numeric">{summary.visitPeople?fmt(summary.contracts/summary.visitPeople*100,1)+'%':'-'}</strong></div>}
 <div className="funnel">{stages.map((stage,index)=>{
 const previous=index?summary[stages[index-1].key]:0;const rate=previous?summary[stage.key]/previous*100:null;
 return <div className="funnel-row" key={stage.key}><button type="button" tabIndex={onSelect?0:-1} className={`funnel-block ${selected===stage.key?'selected':selected?'dimmed':''}`} onClick={()=>onSelect?.(selected===stage.key?null:stage.key)}><span>{stage.label}</span><strong className="numeric">{fmt(summary[stage.key])}<small>{stage.unit}</small></strong></button>
 {index>0&&<div className="stage-rate"><span>{['','到访至认购转化率','认购至签约转化率'][index]}</span><strong className="numeric">{rate===null?'-':fmt(rate,1)+'%'}</strong>{index<stages.length-1&&<ArrowDownOutlined className="rate-arrow"/>}</div>}</div>;
 })}</div></div>;
}
