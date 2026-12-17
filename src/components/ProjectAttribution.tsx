import { useMemo, useState } from 'react';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { conversionAttribution, type ConversionStageKey, type AttributionComparison } from '../utils/conversionAttribution';
import { expenseAttribution } from '../utils/expenseAttribution';
import { stages } from './ConversionFunnel';
import { AttributionResult } from './AttributionResult';
import { Panel } from './Panel';
import { InsetSelector } from './InsetSelector';
import { DataState } from './DataState';
import '../styles/project-analysis.css';

interface Props {
  rows:MarketingPerformanceMetric[]; filter:DashboardFilter; project?:string;
  loading:boolean; error:string; retry:()=>void;
}
type Tab='conversion'|'expense';
const tabs:{value:Tab;label:string}[]=[{value:'conversion',label:'营销转化'},{value:'expense',label:'营销费用'}];
const options=stages.map(({key,label})=>({value:key,label}));

export function ProjectAttribution({rows,filter,project,loading,error,retry}:Props) {
  const [tab,setTab]=useState<Tab>('conversion');
  const [metric,setMetric]=useState<ConversionStageKey>('contracts');
  const [mode,setMode]=useState<AttributionComparison>('mom');
  const yearly=filter.periodType==='year';
  const effective=yearly?'yoy':mode;
  const conversion=tab==='conversion';
  const stage=stages.find(item=>item.key===metric);
  const analysis=useMemo(()=>{
    if(!project||loading||error)return null;
    const scope={...filter,project};
    if(!conversion)return import.meta.env.VITE_USE_MOCK==='false'?null:expenseAttribution(rows,scope,effective);
    const result=conversionAttribution(rows,scope,metric,'channel',effective);
    return result.comparable?result:null;
  },[rows,filter,project,loading,error,conversion,metric,effective]);
  const compare=yearly?<span className="caption">同比</span>:
    <InsetSelector<AttributionComparison> value={mode} onChange={setMode} ariaLabel="项目归因对比" selectedTone="primary"
      options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]}/>;
  return <Panel title="项目归因分析" className="project-attribution numeric">
    <div className="flex items-center justify-between gap-2">
      <InsetSelector<Tab> options={tabs} value={tab} onChange={setTab} ariaLabel="项目归因类型"/>
      {compare}
    </div>
    <div className="flex items-center justify-between mt-3 gap-2">
      <span className="caption">{conversion?'各渠道变化贡献':'一级费用科目变化贡献'}</span>
      {conversion&&<InsetSelector<ConversionStageKey> ariaLabel="转化指标" value={metric} onChange={setMetric} options={options}/>}
    </div>
    <DataState loading={loading} error={error} retry={retry} empty={!analysis}>
      {analysis&&<AttributionResult analysis={analysis} mode={effective} metric={conversion?stage?.label:undefined}
        unit={conversion?stage?.unit:undefined}/>}
    </DataState>
  </Panel>;
}
