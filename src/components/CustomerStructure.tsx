import { useMemo } from 'react';
import { ContainedTable } from './ContainedTable';
import { compactSortColumns } from './CompactSortColumns';
import type { ColumnsType } from 'antd/es/table';
import { buildCustomerStructure,type CustomerStructureRow } from '../utils/customerStructure';
import type { MarketingPerformanceMetric } from '../types';
import { formatProjectMetric } from '../utils/projectTableDisplay';
import { RatioBadge } from './ComparisonBadge';
import { Panel } from './Panel';
import { BaseChart } from './BaseChart';
import { barOption } from '../charts/common';
export function CustomerStructure({rows}:{rows:MarketingPerformanceMetric[]}){
 const data=useMemo(()=>buildCustomerStructure(rows),[rows]);const visits=data.reduce((sum,row)=>sum+row.visits,0),contracts=data.reduce((sum,row)=>sum+row.contracts,0),benchmark=visits?contracts/visits*100:0;
 const columns=useMemo<ColumnsType<CustomerStructureRow>>(()=>compactSortColumns<CustomerStructureRow>([{title:'目标户型',key:'name',dataIndex:'name'},...(['visits','visitShare','subscriptions','contracts'] as const).map(key=>({title:{visits:'到访人数',visitShare:'到访占比',subscriptions:'认购套数',contracts:'签约套数'}[key],key,dataIndex:key,align:'right' as const,sorter:(a:CustomerStructureRow,b:CustomerStructureRow)=>(a[key]||0)-(b[key]||0),render:(value:number|null)=>formatProjectMetric(value,{visits:'人',visitShare:'%',subscriptions:'套',contracts:'套'}[key],key==='visitShare'?1:0)})),{title:'到访至签约转化率',key:'conversion',dataIndex:'conversion',align:'right' as const,render:(value:number|null)=><RatioBadge value={value} benchmark={benchmark}/>}].map(column=>({...column,className:'unit-metric-cell',onHeaderCell:()=>({className:'unit-column-heading'})}))),[benchmark]);
 return <Panel title="客户结构分析"><div className="structure-layout"><BaseChart option={barOption(data.map(row=>({name:row.name,value:row.visits})),'人')}/><ContainedTable rowKey="name" tableLayout="auto" columns={columns} dataSource={data} pagination={false} size="small"/></div></Panel>;
}
