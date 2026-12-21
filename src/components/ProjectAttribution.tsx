import { useExpenseDimension } from '../hooks/useExpenseDimension';
import type { BusinessRow } from '../api/table';
import { attributionDimensions, marketingScope, scopeName } from '../utils/marketingAttribution';
import { useMemo, useState } from 'react';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { conversionAttribution, type AttributionDimension, type ConversionStageKey, type AttributionComparison } from '../utils/conversionAttribution';
import { expenseAttribution } from '../utils/expenseAttribution';
import { stages } from './ConversionFunnel';
import { AttributionResult } from './AttributionResult';
import { Tooltip } from 'antd';
import { InsetSelector } from './InsetSelector';
import { DataState } from './DataState';
import '../styles/project-analysis.css';

interface Props {
  rows:MarketingPerformanceMetric[]; filter:DashboardFilter; selection?:BusinessRow;
  loading:boolean; error:string; retry:()=>void;
}
type Tab='conversion'|'expense';
const tabs:{value:Tab;label:string}[]=[{value:'conversion',label:'营销转化'},{value:'expense',label:'营销费用'}];
const options=stages.map(({key,label})=>({value:key,label}));

export function ProjectAttribution({rows,filter,selection,loading,error,retry}:Props) {
  const [tab,setTab]=useState<Tab>('conversion');
  const [metric,setMetric]=useState<ConversionStageKey>('contracts');
  const [mode,setMode]=useState<AttributionComparison>('mom');
  const [choice,setChoice]=useState<AttributionDimension>('channel');
  const scope=useMemo(()=>marketingScope(filter,selection),[filter,selection]);
  const {dimension:expenseDimension,selectorProps,caption}=useExpenseDimension(scope);
  const dimensions=attributionDimensions(scope);
  const active=dimensions.find(item=>item.value===choice) ?? dimensions[0];
  const dimension=active.value;
  const yearly=filter.periodType==='year';
  const effective=yearly?'yoy':mode;
  const conversion=tab==='conversion';
  const stage=stages.find(item=>item.key===metric);
  const analysis=useMemo(()=>{
    if(loading||error)return null;
    if(!conversion)return import.meta.env.VITE_USE_MOCK==='false'?null:expenseAttribution(rows,scope,effective,'',expenseDimension);
    const result=conversionAttribution(rows,scope,metric,dimension,effective);
    return result.comparable?result:null;
  },[rows,scope,loading,error,conversion,metric,dimension,expenseDimension,effective]);
  const compare=yearly?<span className="caption">同比</span>:
    <InsetSelector<AttributionComparison> value={mode} onChange={setMode} ariaLabel="营销归因对比" selectedTone="primary"
      options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]}/>;
  const selector=conversion ? <InsetSelector<AttributionDimension> ariaLabel="营销转化归因维度"
    value={dimension} options={dimensions} onChange={setChoice} fullWidthTrack/> : <InsetSelector {...selectorProps}/>;
  const name=scopeName(scope);
  return <section className="project-attribution numeric min-w-0">
    <Tooltip title={name}><h3 className="truncate mb-3">营销归因分析 · {name}</h3></Tooltip>
    <div className="flex items-center justify-between gap-2">
      <InsetSelector<Tab> options={tabs} value={tab} onChange={setTab} ariaLabel="营销归因类型"/>
      {compare}
    </div>
    <div className="flex items-center justify-between mt-3 gap-2">
      <span className="caption">{conversion?'各'+active.label+'变化贡献':caption}</span>
      {conversion&&<InsetSelector<ConversionStageKey> ariaLabel="转化指标" value={metric} onChange={setMetric} options={options}/>}
    </div>
    {!analysis && selector}
    <DataState loading={loading} error={error} retry={retry} empty={!analysis}>
      {analysis&&<AttributionResult selector={selector} analysis={analysis} mode={effective}
        unit={conversion?stage?.unit:undefined}/>}
    </DataState>
  </section>;
}
