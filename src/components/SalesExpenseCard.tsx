import { Progress, Tooltip } from 'antd';
import { DollarOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { periodBudget } from '../mocks/expenseOverview';
import { statisticsPeriodPrefix } from '../utils/statisticsPeriod';
import { comparisonChange } from '../utils/comparison';
import { attributionPreviousFilter } from '../utils/conversionAttribution';
import { filterRows, summarize, fmt } from '../utils/metrics';
import { ComparisonBadge } from './ComparisonBadge';
import { KpiValue } from './KpiValue';
import { KpiTrendPopover } from './KpiTrendPopover';
import { token } from '../utils/theme';

interface Props { rows: MarketingPerformanceMetric[]; filter: DashboardFilter; grouped?: boolean }
export function SalesExpenseCard({rows,filter,grouped}:Props) {
  const [open,setOpen] = useState(false);
  const budget=periodBudget(rows,filter);
  const {fee:current,amount}=summarize(filterRows(rows,filter));
  const feeRate=amount ? current / amount * 100 : null;
  const prefix=statisticsPeriodPrefix(filter.periodType);
  const yearly=filter.periodType==='year';
  const prior=filterRows(rows,attributionPreviousFilter(filter,'yoy'));
  const previous=summarize(prior).fee;
  const previousMonth=summarize(filterRows(rows,attributionPreviousFilter(filter,'mom'))).fee;
  const items=budget?.items??[];
  const feeProgress=items[0]?.percent??null;
  return <article className={`panel kpi-card sales-expense-card ${grouped?'project-kpis':''}`}>
    {!grouped&&<div className="kpi-title"><span className="kpi-icon"><DollarOutlined className="metric-icon"/></span><span>销售费用</span><Tooltip title="当前统计周期内的销售费用，不含空置房管理费"><span className="caption ml-auto">ⓘ</span></Tooltip></div>}
    <div className={grouped?'kpi-pair single':'kpi-pair'}>
      <KpiValue label={prefix+'销售费用'} note={prefix+'销售费用'} value={fmt(current,2)} unit="万元">
        <KpiTrendPopover home={!grouped} rows={rows} filter={filter} metric="fee" label="销售费用"
          open={open} onOpenChange={setOpen}/>
      </KpiValue>
      {!grouped && <KpiValue label={prefix+'营销费率'} note="所选周期销售费用 ÷ 同期签约金额 × 100%"
        value={feeRate===null?'—':fmt(feeRate,2)} unit={feeRate===null?'':'%'}/>}
    </div>
    <div className="kpi-comparisons"><span className="kpi-comparison-item"><span className="caption">同比</span><ComparisonBadge value={comparisonChange(current,previous)}/></span>{!yearly&&<span className="kpi-comparison-item"><span className="caption">环比</span><ComparisonBadge value={comparisonChange(current,previousMonth)}/></span>}</div>
    <div className="sales-expense-progresses"><div className="kpi-progress"><div className="kpi-progress-line"><span>{prefix}销售费用使用进度</span><strong className={`numeric ${feeProgress !== null && feeProgress > 100 ? 'budget-progress-warning' : ''}`}>{feeProgress===null?'—':fmt(feeProgress,1)+'%'}</strong></div><Progress className="sales-expense-progress" percent={Math.min(100,Math.max(0,feeProgress??0))} showInfo={false} strokeColor={feeProgress !== null && feeProgress > 100 ? token('color-progress-warning') : 'var(--metric-color)'} size="small"/></div></div>
  </article>;
}
