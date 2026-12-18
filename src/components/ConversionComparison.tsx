import { useMemo, useState } from 'react';
import { Select } from 'antd';
import { SortDescendingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { channelRankingDimensions, type ChannelRankingDimension } from '../utils/channelRanking';
import { conversionComparisonOption, conversionFields } from '../charts/conversionComparison';
import { expenseFields } from '../charts/expenseComparison';
import { BaseChart } from './BaseChart';
import { DataState } from './DataState';
import { InsetSelector } from './InsetSelector';
import { Panel } from './Panel';
import { SectionTabs } from './SectionTabs';

interface ComparisonProps { rows: MarketingPerformanceMetric[]; filter: DashboardFilter }
type View = 'conversion' | 'expense';
const tabs: {key:View; label:string}[] = [
  { key: 'conversion', label: '营销转化对比分析' },
  { key: 'expense', label: '营销费用对比分析' },
];
const labels = { group: '城市群', organization: '城市', project: '项目' };
const mock = import.meta.env.VITE_USE_MOCK !== 'false';
const feeOptions = expenseFields.map(field => ({
  ...field, disabled: !mock && ['transaction','nonTransaction'].includes(field.value),
}));

export function ConversionComparison({rows,filter}: ComparisonProps) {
  const navigate = useNavigate();
  const options = channelRankingDimensions(filter);
  const [selected,setSelected] = useState<ChannelRankingDimension>(options[0]);
  const [view,setView] = useState<View>('conversion');
  const [sorts,setSorts] = useState({conversion:'visitPeople',expense:'fee'});
  const expense = view === 'expense';
  const dimension = options.includes(selected) ? selected : options[0];
  const sort = sorts[view];
  const option = useMemo(() => conversionComparisonOption(rows,dimension,sort,expense,mock),
    [rows,dimension,sort,expense]);

  function select(name?:string) {
    if (!name || name === '均值') return;
    if (dimension === 'project') navigate(`/marketing-analysis/project/${encodeURIComponent(name)}`);
    if (dimension === 'organization') navigate(`/marketing-analysis/city/${encodeURIComponent(name)}`);
  }

  const tools = <div className="flex flex-wrap gap-3 items-center">
    <span className="caption">排序字段</span>
    <Select aria-label="排序字段" size="small" className="sort-select" value={sort}
      options={expense ? feeOptions : conversionFields} suffixIcon={<SortDescendingOutlined/>}
      onChange={value => setSorts(current => ({...current,[view]:value}))}/>
    <InsetSelector ariaLabel={expense ? '营销费用对比分析维度' : '营销转化对比分析维度'}
      value={dimension} options={options.map(value => ({value,label:labels[value]}))}
      onChange={setSelected}/>
  </div>;

  return <Panel className="conversion-comparison">
    <SectionTabs ariaLabel="营销对比分析" value={view} items={tabs} onChange={setView} extra={tools}/>
    {expense && !mock && <p className="caption">当前数据源未提供成交费用和非成交费用明细。</p>}
    <DataState empty={!rows.length}>
      <BaseChart option={option} onClick={event => select(event.name)}/>
    </DataState>
  </Panel>;
}
