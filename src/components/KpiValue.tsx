import { Tooltip } from 'antd';
interface KpiValueProps {label:string; value:string; unit:string; note:string; children?:React.ReactNode}
export function KpiValue({label,value,unit,note,children}:KpiValueProps){
 return <div className="kpi-data-group">
  <div className="kpi-label"><Tooltip title={note}><span className="kpi-label-text">{label}</span></Tooltip>{children}</div>
  <Tooltip title={value+' '+unit}><div className="kpi-number numeric">{value}<small>{unit}</small></div></Tooltip>
 </div>;
}
