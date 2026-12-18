import { useMemo,useState,useEffect } from 'react';
import { Button,Input,Radio,Dropdown,Checkbox,App } from 'antd';
import { DownloadOutlined,SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ProjectAttribution } from './ProjectAttribution';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import { type BusinessRow,type TableKind } from '../api/table';
import { useBusinessTable } from '../hooks/useBusinessTable';
import { businessColumns } from './BusinessColumns';
import { compactSortColumns } from './CompactSortColumns';
import { Panel } from './Panel';
import { ContainedTable } from './ContainedTable';
import { DataState } from './DataState';
import { downloadBusinessCsv } from '../utils/businessCsv';
import { marketingPathRows } from '../utils/marketingRows';
import { useMarketingTree } from '../hooks/useMarketingTree';
import { AdvisorDrawer } from './AdvisorDrawer';
import { BusinessDataTabs } from './BusinessDataTabs';
interface BusinessTableProps {projectRows?:MarketingPerformanceMetric[];filter:DashboardFilter;kind?:TableKind;projects?:string[];tabs?:boolean;benchmark:number;}
const stages=[{label:'全部',value:'全部'},{label:'新盘',value:'新开盘'},{label:'持销',value:'持续销售'},{label:'尾盘',value:'尾盘'},{label:'未开盘',value:'未开盘'}];
export function BusinessTable({projectRows,filter,kind='project',projects,tabs,benchmark}:BusinessTableProps){
 const [active,setActive]=useState<TableKind>(kind),[search,setSearch]=useState(''),[stage,setStage]=useState('全部'),[page,setPage]=useState(1),[pageSize,setPageSize]=useState(20),[sort,setSort]=useState({sortField:'amount',sortOrder:'descend' as 'ascend'|'descend'}),[hidden,setHidden]=useState<string[]>([]),[advisor,setAdvisor]=useState<BusinessRow|null>(null);
 const navigate=useNavigate(),{message}=App.useApp();const query={kind:active,hierarchy:active==='project'||undefined,filter,search,stage,page,pageSize,...sort,projects};
 const {items,total,loading,error,retry}=useBusinessTable(query);
 useEffect(()=>setPage(1),[search,stage,filter,active,projects]);
 const allColumns=useMemo(()=>businessColumns({kind:active,year:filter.periodType==='year',benchmark,open:row=>active==='project'?navigate(`/marketing-analysis/project/${encodeURIComponent(row.name)}`):setAdvisor(row)}),[active,filter.periodType,benchmark,navigate]);
 const columns=useMemo(()=>compactSortColumns(allColumns,sort).filter(col=>!hidden.includes(String(col.key))),[allColumns,hidden,sort]);
 const scopeKey=JSON.stringify([filter.organizationLabel,filter.organization,filter.organizationNames,filter.city,filter.region,filter.project,stage,page]);
 const tree=useMarketingTree(items,search,scopeKey);
 const analysisRows=useMemo(()=>{
   if(!projectRows || !tree.current?.children?.length || (!search && stage==='全部'))return projectRows;
   const names=new Set(marketingPathRows(tree.current.children).filter(({row})=>!row.children?.length).map(({row})=>row.name));
   return projectRows.filter(row=>names.has(row.project));
 },[projectRows,tree.current,search,stage]);
 const title=active==='project'?'营销数据明细':active==='self'?'自渠数据':'顾问清单';
 async function download(){
   try{await downloadBusinessCsv(query,title,allColumns);}
   catch{void message.error('导出失败，请重试');}
 }
 const expand=active==='project' && tree.hasParents &&
   <Button onClick={tree.toggleAll}>{tree.allOpen?'全部收起':'全部展开'}</Button>;
 const tools=<div className="table-tools"><Input.Search aria-label="名称搜索" allowClear className="search-input" placeholder={active==='project'?'搜索项目名称':'搜索顾问或项目名称'} value={search} onChange={event=>setSearch(event.target.value)}/>{active==='project'&&<Radio.Group className="table-stages" value={stage} options={stages} optionType="button" size="small" onChange={event=>setStage(event.target.value)}/>}
 <div className="table-actions">{expand}<Dropdown trigger={['click']} popupRender={()=> <div className="panel flex flex-col gap-2">{allColumns.map(col=><Checkbox disabled={active==='project'&&col.key==='name'} key={String(col.key)} checked={!hidden.includes(String(col.key))} onChange={event=>setHidden(event.target.checked?hidden.filter(key=>key!==String(col.key)):[...hidden,String(col.key)])}>{String(col.title)}</Checkbox>)}</div>}><Button icon={<SettingOutlined/>}>列设置</Button></Dropdown><Button icon={<DownloadOutlined/>} onClick={()=>void download()}>导出 CSV</Button></div></div>;
 const table=<Panel className="business-table" title={tabs?undefined:title} extra={tabs?undefined:tools}>{tabs&&<BusinessDataTabs value={active} onChange={setActive} extra={tools}/>}
 <DataState error={error} retry={retry}><ContainedTable<BusinessRow> rowKey="id" size="small" columns={columns} dataSource={items} loading={loading} tableLayout="auto" scrollX="max-content" expandable={projectRows?tree.expandable:undefined}
 onRow={projectRows?tree.onRow:undefined} rowClassName={projectRows?tree.rowClassName:undefined} pageSticky pagination={{current:page,pageSize,total,showSizeChanger:true,showTotal:value=>tree.hasParents?`共 ${value} 个城市群`:`共 ${value} 条`}} onChange={(pagination,_filters,sorter)=>{setPage(pagination.current||1);setPageSize(pagination.pageSize||20);if(!Array.isArray(sorter)&&sorter.order)setSort({sortField:String(sorter.columnKey),sortOrder:sorter.order});}}/></DataState>
 <AdvisorDrawer row={advisor} filter={filter} onClose={()=>setAdvisor(null)}/></Panel>;
 if(!analysisRows)return table;
 return <div className="project-analysis">
   {table}
   <ProjectAttribution rows={analysisRows} filter={filter} selection={tree.current}
     loading={loading} error={error} retry={retry}/>
 </div>;
}
