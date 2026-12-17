import { Drawer,Table } from 'antd';
import { useMemo,useState } from 'react';
import type { ColumnsType } from 'antd/es/table';
import type { BusinessRow } from '../api/table';
import type { AggregateRow,DashboardFilter } from '../types';
import { fmt,groupRows,filterRows } from '../utils/metrics';
import { buildCustomerStructure,type CustomerStructureRow } from '../utils/customerStructure';
import { channelAverageRow } from '../utils/channelAverage';
import { useDashboardStore } from '../stores/dashboard';
import { Panel } from './Panel';
import { ChannelDonut } from './ChannelDonut';
import { barOption } from '../charts/common';
import { BaseChart } from './BaseChart';
export function AdvisorDrawer({row,filter,onClose}:{row:BusinessRow|null;filter:DashboardFilter;onClose:()=>void}){
 const rows=useDashboardStore(s=>s.rows),[active,setActive]=useState(''),facts=row?.records||[],plans=buildCustomerStructure(facts),groups=groupRows(facts,'channel'),average=channelAverageRow(groups),total=facts.reduce((sum,item)=>sum+item.contracts,0);
 const projectChannels=groupRows(filterRows(rows,{...filter,project:row?.project||''}),'channel');
 const planColumns=useMemo<ColumnsType<CustomerStructureRow>>(()=>[{title:'目标户型',dataIndex:'name',key:'name'},...(['visits','subscriptions','contracts','conversion'] as const).map(key=>({title:{visits:'接待人数（人）',subscriptions:'认购套数（套）',contracts:'签约套数（套）',conversion:'到访至签约转化率（%）'}[key],key,dataIndex:key,align:'right' as const,render:(value:number|null)=>value===null?'-':fmt(value,key==='conversion'?1:0)}))],[]);
 const channelColumns=useMemo<ColumnsType<AggregateRow>>(()=>[{title:'渠道',dataIndex:'name',key:'name'},...(['visitPeople','subscriptionUnits','contracts'] as const).map(key=>({title:{visitPeople:'到访人数（人）',subscriptionUnits:'认购套数（套）',contracts:'签约套数（套）'}[key],key,dataIndex:key,align:'right' as const,render:(value:number,record:AggregateRow)=>fmt(value,record.name==='平均值'?2:0)})),{title:'签约占比',key:'share',align:'right',render:(_,record)=>record.name==='平均值'?'-':fmt(record.contracts/(total||1)*100,1)+'%'},{title:'到访至签约转化率',key:'rate',align:'right',render:(_,record)=>record.visitPeople?fmt(record.contracts/record.visitPeople*100,record.name==='平均值'?2:1)+'%':'-'},{title:'项目到访至签约转化率',key:'projectRate',align:'right',render:(_,record)=>{const project=projectChannels.find(item=>item.name===record.name);return project?.visitPeople?fmt(project.contracts/project.visitPeople*100,1)+'%':'-';}}],[total,projectChannels]);
 const stats=row?[['签约金额（万元）',fmt(row.amount,2)],['签约套数（套）',fmt(row.contracts)],['到访至签约转化率',row.visitConversion===null?'-':fmt(row.visitConversion,1)+'%'],['平均成交周期（天）',row.dealCycle===null?'-':fmt(row.dealCycle,2)]]:[];
 return <Drawer title={`${row?.name||''}转化分析`} width="88%" open={!!row} onClose={onClose} destroyOnHidden><div className="drawer-content"><div className="drawer-stats">{stats.map(([title,value])=><div className="drawer-stat" key={title}><span className="caption">{title}</span><strong>{value}</strong></div>)}</div><Panel title="户型转化分析"><div className="structure-layout"><BaseChart option={barOption(plans.map(plan=>({name:plan.name,value:plan.visits})),'人')}/><Table rowKey="name" columns={planColumns} dataSource={plans} pagination={false} size="small"/></div></Panel>
 <Panel title="渠道转化分析"><div className="structure-layout"><ChannelDonut items={groups.map(item=>({name:item.name,value:item.contracts}))} label="签约套数构成" unit="套" active={active} onHover={setActive} onLeave={()=>setActive('')}/><Table rowKey="name" columns={channelColumns} dataSource={average?[...groups,average]:groups} pagination={false} size="small" rowClassName={item=>item.name==='平均值'?'average-row':active===item.name?'channel-highlight':''} onRow={item=>({onMouseEnter:()=>setActive(item.name==='平均值'?'':item.name),onMouseLeave:()=>setActive('')})}/></div></Panel></div></Drawer>;
}
