import { useMemo,useState } from 'react';
import { InsetSelector } from './InsetSelector';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { channelRankingDimensions,channelRankingMetrics } from '../utils/channelRanking';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import { buildChannelComparison,type ChannelComparisonDimension } from '../utils/channelComparison';
import { channelRankingOption } from '../charts/channelRanking';
import { BaseChart } from './BaseChart';
import { Panel } from './Panel';
import { DataState } from './DataState';
interface ChannelRankingProps {rows:MarketingPerformanceMetric[];filter:DashboardFilter;channel:string;metric:ConversionStageKey;loading?:boolean;error?:string;onRetry?:()=>void;}
const labels={group:'城市群',organization:'城市',project:'项目',advisor:'顾问'};
export function ChannelRanking({rows,filter,channel,metric,loading,error,onRetry}:ChannelRankingProps){
 const dimensions:ChannelComparisonDimension[]=filter.project?['advisor']:channelRankingDimensions(filter);
 const [active,setActive]=useState<ChannelComparisonDimension>(dimensions[0]);const dimension=dimensions.includes(active)?active:dimensions[0];
 const data=useMemo(()=>buildChannelComparison(rows,filter,channel,metric,dimension),[rows,filter,channel,metric,dimension]);
 const option=useMemo(()=>channelRankingOption(data,channelRankingMetrics[metric].unit),[data,metric]);
 return <Panel title={`${channel} · ${channelRankingMetrics[metric].name}${filter.project?'顾问对比':'分布'}`} extra={dimensions.length>1&&<InsetSelector ariaLabel="渠道分布分析维度" options={dimensions.map(value=>({value,label:labels[value]}))} value={dimension} onChange={setActive}/>}><DataState loading={loading} error={error} retry={onRetry} empty={!data.items.length}><BaseChart option={option}/></DataState></Panel>;
}
