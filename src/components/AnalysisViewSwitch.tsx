import { InsetSelector } from './InsetSelector';
export type AnalysisView='结构分析'|'归因分析';
interface AnalysisViewSwitchProps {value:AnalysisView;onChange:(value:AnalysisView)=>void;}
const views:AnalysisView[]=['结构分析','归因分析'];
export function AnalysisViewSwitch({value,onChange}:AnalysisViewSwitchProps){
 return <InsetSelector ariaLabel="渠道分析视图" value={value} onChange={onChange} options={views.map(view=>({value:view,label:view}))}/>;
}
