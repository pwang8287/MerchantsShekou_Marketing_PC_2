import { useExpenseDimension } from '../hooks/useExpenseDimension';
import { AttributionResult } from './AttributionResult';
import { useMemo, useState } from 'react';
import { InsetSelector } from './InsetSelector';
import { Panel } from './Panel';
import { DataState } from './DataState';
import { expenseAttribution } from '../utils/expenseAttribution';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';

interface Props { rows: MarketingPerformanceMetric[]; filter: DashboardFilter; selected:string }
export function ExpenseAttribution({rows,filter,selected}:Props) {
  const [mode,setMode]=useState<'yoy'|'mom'>('mom');
  const {dimension,selectorProps}=useExpenseDimension(filter);
  const selector=<InsetSelector {...selectorProps}/>;
  const yearly=filter.periodType==='year';
  const effective=yearly?'yoy':mode;
  const analysis=useMemo(()=>expenseAttribution(rows,filter,effective,selected,dimension),[rows,filter,effective,selected,dimension]);
  const title='营销费用归因分析'+(selected?' · '+selected:'');
  const compare=yearly?<span className="caption">同比</span>:
    <InsetSelector<'yoy'|'mom'> ariaLabel="费用归因对比" selectedTone="primary" value={mode}
      options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]} onChange={setMode}/>;
  return <Panel title={title} extra={compare}>
    {!analysis && <>{selector}<p className="caption">所选期间或对比期间缺少数据</p></>}
    <DataState empty={!analysis}>
      {analysis && <AttributionResult analysis={analysis} mode={effective} selector={selector}/>}
    </DataState>
  </Panel>;
}
