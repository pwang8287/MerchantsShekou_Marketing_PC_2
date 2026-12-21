import { useExpenseDimension } from '../hooks/useExpenseDimension';
import { AttributionResult } from './AttributionResult';
import { useMemo, useState } from 'react';
import { InsetSelector } from './InsetSelector';
import { Tooltip } from 'antd';
import { DataState } from './DataState';
import { expenseAttribution } from '../utils/expenseAttribution';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';

interface Props { rows: MarketingPerformanceMetric[]; filter: DashboardFilter; selected:string; selectionLabel:string }
export function ExpenseAttribution({rows,filter,selected,selectionLabel}:Props) {
  const [mode,setMode]=useState<'yoy'|'mom'>('mom');
  const {dimension,selectorProps}=useExpenseDimension(filter);
  const selector=<InsetSelector {...selectorProps}/>;
  const yearly=filter.periodType==='year';
  const effective=yearly?'yoy':mode;
  const analysis=useMemo(()=>expenseAttribution(rows,filter,effective,selected,dimension),[rows,filter,effective,selected,dimension]);
  const title='营销费用归因分析'+(selectionLabel?' · '+selectionLabel:'');
  const compare=yearly?<span className="caption">同比</span>:
    <InsetSelector<'yoy'|'mom'> ariaLabel="费用归因对比" selectedTone="primary" value={mode}
      options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]} onChange={setMode}/>;
  return <section className="expense-analysis min-w-0 flex flex-col">
    <div className="flex items-center justify-between gap-3">
      <Tooltip title={title}><h3 className="truncate">{title}</h3></Tooltip>
      {compare}
    </div>
    {!analysis && <>{selector}<p className="caption">所选期间或对比期间缺少数据</p></>}
    <DataState empty={!analysis}>
      {analysis && <AttributionResult analysis={analysis} mode={effective} selector={selector}/>}
    </DataState>
  </section>;
}
