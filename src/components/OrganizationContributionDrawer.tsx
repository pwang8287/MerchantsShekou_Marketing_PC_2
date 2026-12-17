import { Drawer,Table } from 'antd';
import { useMemo,useState } from 'react';
import type { ColumnsType } from 'antd/es/table';
import type { DashboardFilter } from '../types';
import type { OrganizationContributionNode } from '../utils/organizationContribution';
import { fmt } from '../utils/metrics';
import { formatStatisticsPeriod } from '../utils/statisticsPeriod';
import { channelCatalog } from '../mocks/channels';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import { compactSortColumns } from './CompactSortColumns';
import { ContributionExpandIcon } from './ContributionExpandIcon';
import { useContribution } from '../hooks/useContribution';
import { DataState } from './DataState';
import { Panel } from './Panel';
interface ContributionDrawerProps {open:boolean;onClose:()=>void;filter:DashboardFilter;metric:ConversionStageKey;}
const labels={visitPeople:'到访人数',subscriptionUnits:'认购套数',contracts:'签约套数'};
const units={visitPeople:'人',subscriptionUnits:'套',contracts:'套'};
export function OrganizationContributionDrawer({open,onClose,filter,metric}:ContributionDrawerProps){
 const [sort,setSort]=useState<{sortField:string;sortOrder:'ascend'|'descend'}>({sortField:'value',sortOrder:'descend'});
 const [expandedRowKeys,setExpandedRowKeys]=useState<React.Key[]>([]);
 const data=useContribution({filter,metric,...sort},open);
 const columns=useMemo<ColumnsType<OrganizationContributionNode>>(()=>compactSortColumns([
  {title:'城市群 / 城市 / 项目',dataIndex:'name',key:'name',width:250},
  {title:labels[metric],dataIndex:'value',key:'value',align:'right' as const,sorter:true,render:(value:number)=>`${fmt(value)} ${units[metric]}`},
  {title:'占比',dataIndex:'share',key:'share',align:'right' as const,sorter:true,render:(value:number|null)=>value===null?'-':fmt(value,2)+'%'},
  ...channelCatalog.map(channel=>({title:channel.name,key:channel.id,align:'right' as const,sorter:true,render:(_:unknown,row:OrganizationContributionNode)=>fmt(row.channels[channel.name]??0)})),
 ].map(column=>({...column,className:'unit-metric-cell',onHeaderCell:()=>({className:'unit-column-heading'})})),sort),[metric,sort]);
 const organization=filter.project||filter.organizationLabel||filter.organization||filter.region||'招商蛇口';
 return <Drawer title="组织贡献明细" open={open} onClose={onClose} width="84%" destroyOnHidden>
  <div className="contribution-context numeric"><span>{organization} · {formatStatisticsPeriod(filter)}</span><span>{labels[metric]}：{fmt(data.total)} {units[metric]}</span></div>
  <Panel><DataState error={data.error} empty={!data.loading&&!data.nodes.length} retry={data.retry}>
   <Table<OrganizationContributionNode> rowKey="id" columns={columns} dataSource={data.nodes} loading={data.loading} pagination={false} sticky scroll={{x:'max-content'}} tableLayout="auto" expandable={{childrenColumnName:'children',expandIcon:ContributionExpandIcon,expandedRowKeys,onExpandedRowsChange:keys=>setExpandedRowKeys([...keys])}} onChange={(_pagination,_filters,sorter)=>{const selected=Array.isArray(sorter)?sorter[0]:sorter;setSort({sortField:String(selected.columnKey||'value'),sortOrder:selected.order==='ascend'?'ascend':'descend'});}}/>
  </DataState></Panel>
 </Drawer>;
}
