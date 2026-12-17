import { Tooltip } from 'antd';
import { fmt } from '../utils/metrics';
interface EfficiencyMetricProps {name:string;value:number|null;unit:string;}
export function EfficiencyMetric({name,value,unit}:EfficiencyMetricProps){
 const text=value===null?'-':fmt(value,unit==='倍'?1:2);
 return <div className="efficiency-item"><Tooltip title={name}><span className="efficiency-label">{name}</span></Tooltip><Tooltip title={`${text} ${unit}`}><div className="efficiency-number numeric"><span className="efficiency-value-text">{text}</span><small>{unit}</small></div></Tooltip></div>;
}
