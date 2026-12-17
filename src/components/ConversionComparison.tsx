import { useMemo,useState } from 'react';
import { Select } from 'antd';
import { InsetSelector } from './InsetSelector';
import { SortDescendingOutlined } from '@ant-design/icons';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { channelRankingDimensions,type ChannelRankingDimension } from '../utils/channelRanking';
import { conversionComparisonOption,conversionFields,comparisonGroups } from '../charts/conversionComparison';
import { BaseChart } from './BaseChart';
import { Panel } from './Panel';
import { useNavigate } from 'react-router-dom';
export function ConversionComparison({rows,filter}:{rows:MarketingPerformanceMetric[];filter:DashboardFilter}){
 const options=channelRankingDimensions(filter),[selected,setSelected]=useState<ChannelRankingDimension>(options[0]),[sort,setSort]=useState('visitPeople'),navigate=useNavigate();const dimension=options.includes(selected)?selected:options[0];
 const option=useMemo(()=>conversionComparisonOption(rows,dimension,sort),[rows,dimension,sort]);
 function select(name:string){if(dimension==='project')navigate(`/marketing-analysis/project/${encodeURIComponent(name)}`);if(dimension==='organization')navigate(`/marketing-analysis/city/${encodeURIComponent(name)}`);}
 const tools=<div className="flex flex-wrap gap-3 items-center"><span className="caption">排序字段</span><Select aria-label="排序字段" size="small" className="sort-select" value={sort} options={conversionFields} onChange={setSort} suffixIcon={<SortDescendingOutlined/>}/><InsetSelector ariaLabel="营销转化对比分析维度" value={dimension} options={options.map(value=>({value,label:{group:'城市群',organization:'城市',project:'项目'}[value]}))} onChange={value=>setSelected(value as ChannelRankingDimension)}/></div>;
 return <Panel className="conversion-comparison" title="营销转化对比分析" extra={tools}><BaseChart option={option} onClick={event=>{if(event.name&&event.name!=='均值')select(event.name);}}/></Panel>;
}
