import { useState,useMemo } from 'react';
import { Drawer } from 'antd';
import type { DashboardFilter } from '../types';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import { useDashboardStore } from '../stores/dashboard';
import { filterRows,groupRows,summarize,fmt } from '../utils/metrics';
import { formatStatisticsPeriod } from '../utils/statisticsPeriod';
import { Panel } from './Panel';
import { ConversionFunnel } from './ConversionFunnel';
import { ChannelFunnelTable } from './ChannelFunnelTable';
import { ChannelDonut } from './ChannelDonut';
import { ChannelLegendTable } from './ChannelLegendTable';
import { ChannelRanking } from './ChannelRanking';
import { nationalChannelRows } from '../utils/channelBenchmark';
export function ChannelDrawer({channel,filter,metric,onClose}:{channel:string;filter:DashboardFilter;metric:ConversionStageKey;onClose:()=>void}){
 const rows=useDashboardStore(s=>s.rows),[active,setActive]=useState('');
 const status=useDashboardStore(state=>state.status),error=useDashboardStore(state=>state.error),reload=useDashboardStore(state=>state.load);
 const current=useMemo(()=>filterRows(rows,{...filter,channel}),[rows,filter,channel]);const summary=summarize(current),groups=groupRows(current,'channelObject'),national=groupRows(nationalChannelRows(rows,filter,channel),'channelObject');
 const stats=[['签约金额（万元）',fmt(summary.amount,2)],['签约套数（套）',fmt(summary.contracts)],['到访至签约转化率',summary.visitPeople?fmt(summary.contracts/summary.visitPeople*100,1)+'%':'-'],['平均成交获客成本（元/套）',summary.contracts?fmt(summary.fee*10000/summary.contracts,2):'-']];
 const organization=filter.project||filter.organizationLabel||filter.organization||'招商蛇口';
 return <Drawer title={`${organization} · ${channel}渠道转化分析`} width="88%" open={!!channel} onClose={onClose} destroyOnHidden><div className="drawer-content"><p className="muted">{formatStatisticsPeriod(filter)}</p><div className="drawer-stats">{stats.map(([label,value])=><div key={label} className="drawer-stat"><span className="caption">{label}</span><strong className="numeric">{value}</strong></div>)}</div>
 <Panel className="channel-funnel-panel" title={`${channel} · 关键环节漏斗分析`} subtitle="到访：人 / 认购、签约：套"><div className="channel-funnel-layout"><ConversionFunnel summary={summary} focus={false} compact/><div className="channel-stage-analysis"><ChannelFunnelTable rows={rows} filter={filter} channel={channel}/></div></div></Panel>
 {channel==='线上获客'&&<Panel title="二级渠道结构与明细"><div className="structure-layout"><ChannelDonut items={groups.map(row=>({name:row.name,value:row.visitPeople}))} label="到访人数" unit="人" active={active} onHover={setActive} onLeave={()=>setActive('')}/><ChannelLegendTable rows={groups} metric="visitPeople" active={active} onHover={setActive} onLeave={()=>setActive('')} secondary national={filter.organization?national:undefined}/></div></Panel>}
 <ChannelRanking rows={rows} filter={filter} channel={channel} metric={metric} loading={status==='loading'} error={status==='error'?error:undefined} onRetry={()=>void reload()}/></div></Drawer>;
}
