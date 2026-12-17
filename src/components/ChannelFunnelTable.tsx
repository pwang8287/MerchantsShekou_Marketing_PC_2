import { useMemo } from 'react';
import { ConfigProvider } from 'antd';
import { ContainedTable } from './ContainedTable';
import type { ColumnsType } from 'antd/es/table';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { buildChannelFunnel } from '../utils/channelFunnel';
import { comparisonChannelRows,nationalChannelRows } from '../utils/channelBenchmark';
import { summarize,fmt,filterRows } from '../utils/metrics';
import { comparisonChange } from '../utils/comparison';
import { ComparisonBadge } from './ComparisonBadge';
interface StageRow {name:string;value:number;unit:string;prior:number|null;previous:number|null;rate:number|null;national:number|null;cumulative:number|null;}
export function ChannelFunnelTable({rows,filter,channel}:{rows:MarketingPerformanceMetric[];filter:DashboardFilter;channel:string}){
 const data=useMemo(()=>{const current=buildChannelFunnel(filterRows(rows,filter),channel),prior=buildChannelFunnel(comparisonChannelRows(rows,filter,channel,'yoy')||[],channel),previous=buildChannelFunnel(comparisonChannelRows(rows,filter,channel,'mom')||[],channel),national=buildChannelFunnel(nationalChannelRows(rows,filter,channel),channel);return current.map((item,index)=>({...item,prior:prior[index]?.value??null,previous:previous[index]?.value??null,national:national[index]?.rate??null}));},[rows,filter,channel]);
 const columns=useMemo<ColumnsType<StageRow>>(()=>{const result:ColumnsType<StageRow>=[{title:'关键环节',dataIndex:'name',key:'name'},{title:'数量',dataIndex:'value',key:'value',align:'right',render:(value:number)=>fmt(value)},{title:'去年同期值',dataIndex:'prior',key:'prior',align:'right',render:(value:number|null)=>value===null?'-':fmt(value)},{title:'同比',key:'yoy',align:'right',render:(_,row)=><ComparisonBadge value={comparisonChange(row.value,row.prior)}/>}];
 if(filter.periodType==='month')result.push({title:'上个月值',dataIndex:'previous',key:'previous',align:'right',render:(value:number|null)=>value===null?'-':fmt(value)},{title:'环比',key:'mom',align:'right',render:(_,row)=><ComparisonBadge value={comparisonChange(row.value,row.previous)}/>});
 result.push({title:'上一步转化率',dataIndex:'rate',key:'rate',align:'right',render:(value:number|null)=>value===null?'-':fmt(value,1)+'%'});if(filter.organization)result.push({title:'全国转化率',dataIndex:'national',key:'national',align:'right',render:(value:number|null)=>value===null?'-':fmt(value,1)+'%'});result.push({title:'累计转化率',dataIndex:'cumulative',key:'cumulative',align:'right',render:(value:number|null)=>value===null?'-':fmt(value,1)+'%'});return result;
 },[filter.periodType,filter.organization]);
 const selected=summarize(filterRows(rows,{...filter,channel}));
 return <><div className="focus-strip">重点关注：到访→签约 <strong className="numeric">{selected.visitPeople?fmt(selected.contracts/selected.visitPeople*100,1)+'%':'-'}</strong></div><ConfigProvider theme={{components:{Table:{cellPaddingBlockSM:11}}}}><ContainedTable<StageRow> rowKey="name" size="small" columns={columns} dataSource={data} pagination={false}/></ConfigProvider></>;
}
