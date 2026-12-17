import { Tooltip } from 'antd';
import { ComparisonBadge } from './ComparisonBadge';
import { fmt } from '../utils/metrics';
interface KpiComparisonProps {yoy:number|null;mom:number|null;showMom:boolean;}
export function KpiComparison({yoy,mom,showMom}:KpiComparisonProps){
 const items=showMom?[{id:'yoy',label:'同比',value:yoy},{id:'mom',label:'环比',value:mom}]:[{id:'yoy',label:'同比',value:yoy}];
 return <div className="kpi-comparisons">{items.map(item=><Tooltip key={item.id} title={`${item.label} ${item.value===null?'-':fmt(item.value,2)+'%'}`}><span className="kpi-comparison-item"><span className="caption">{item.label}</span><ComparisonBadge value={item.value}/></span></Tooltip>)}</div>;
}
