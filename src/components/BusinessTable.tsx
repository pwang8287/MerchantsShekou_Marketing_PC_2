import { useMemo,useState,useEffect } from 'react';
import { App } from 'antd';
import type { TableProps } from 'antd';
import { ProjectAttribution } from './ProjectAttribution';
import type { DashboardFilter, MarketingPerformanceMetric } from '../types';
import type { BusinessRow,TableKind,MarketingLevel,TableQuery } from '../api/table';
import { useBusinessTable } from '../hooks/useBusinessTable';
import { useMarketingSelection } from '../hooks/useMarketingSelection';
import { businessColumns,levelNames } from './BusinessColumns';
import { compactSortColumns } from './CompactSortColumns';
import { Panel } from './Panel';
import { ContainedTable } from './ContainedTable';
import { DataState } from './DataState';
import { downloadBusinessCsv } from '../utils/businessCsv';
import { AdvisorDrawer } from './AdvisorDrawer';
import { BusinessDataTabs } from './BusinessDataTabs';
import { BusinessTableTools } from './BusinessTableTools';
import { SectionTabs } from './SectionTabs';

interface BusinessTableProps {
  projectRows?:MarketingPerformanceMetric[]; filter:DashboardFilter; kind?:TableKind;
  projects?:string[]; tabs?:boolean; benchmark:number;
}
const levels:MarketingLevel[]=['group','organization','project'];
const levelTabs=levels.map(key=>({key,label:levelNames[key]}));

function useTableView({filter,kind='project',projects,benchmark}:BusinessTableProps){
  const [active,setActive]=useState(kind);
  const [level,setLevel]=useState<MarketingLevel>('group');
  const [search,setSearch]=useState(''),[stage,setStage]=useState('全部');
  const [page,setPage]=useState(1),[pageSize,setPageSize]=useState(20);
  const [sort,setSort]=useState<Pick<TableQuery,'sortField'|'sortOrder'>>({sortField:'amount',sortOrder:'descend'});
  const [hidden,setHidden]=useState<string[]>([]),[advisor,setAdvisor]=useState<BusinessRow|null>(null);
  const {message}=App.useApp();
  const marketing=active==='project';
  const query:TableQuery={kind:active,level:marketing?level:undefined,filter,search,stage,page,pageSize,...sort,projects};
  const result=useBusinessTable(query);
  useEffect(()=>setPage(1),[filter,projects,active]);
  const allColumns=useMemo(()=>businessColumns({kind:active,level,year:filter.periodType==='year',benchmark,
    open:setAdvisor
  }),[active,level,filter.periodType,benchmark]);
  const columns=useMemo(()=>compactSortColumns(allColumns,sort).filter(col=>!hidden.includes(String(col.key))),
    [allColumns,hidden,sort]);
  const title=marketing?'营销数据明细-'+levelNames[level]:active==='self'?'自渠数据':'顾问清单';
  async function download(){
    try{await downloadBusinessCsv(query,title,allColumns);}
    catch{void message.error('导出失败，请重试');}
  }
  function changeLevel(next:MarketingLevel){
    setLevel(next);setSearch('');setStage('全部');setPage(1);
  }
  const onChange:TableProps<BusinessRow>['onChange']=(pagination,_filters,sorter)=>{
    setPage(pagination.current||1);setPageSize(pagination.pageSize||20);
    if(!Array.isArray(sorter)&&sorter.order)setSort({sortField:String(sorter.columnKey),sortOrder:sorter.order});
  };
  const tools=<BusinessTableTools query={query} columns={allColumns} hidden={hidden} setHidden={setHidden}
    search={text=>{setSearch(text);setPage(1);}} stage={value=>{setStage(value);setPage(1);}} download={download}/>;
  return {result,query,level,active,setActive,changeLevel,tools,columns,advisor,setAdvisor,title,onChange};
}

export function BusinessTable(props:BusinessTableProps){
  const {projectRows,filter,tabs}=props;
  const view=useTableView(props);
  const {result,query,level,tools}=view;
  const {items,total,loading,error,retry}=result;
  const scope=JSON.stringify([level,filter.organizationLabel,filter.organization,filter.organizationNames,
    filter.city,filter.region,filter.project,query.search,query.stage,query.page]);
  const selection=useMarketingSelection(items,scope);
  const table=<DataState error={error} retry={retry}>
    <ContainedTable<BusinessRow> key={level} rowKey="id" size="small" columns={view.columns}
      dataSource={items} loading={loading} tableLayout="auto" scrollX="max-content"
      onRow={projectRows?selection.onRow:undefined} rowClassName={projectRows?selection.rowClassName:undefined}
      pageSticky={!projectRows} bodyHeightToken={projectRows?'marketing-table-height':undefined}
      pagination={{current:query.page,pageSize:query.pageSize,total,showSizeChanger:true,showTotal:value=>`共 ${value} 条`}}
      onChange={view.onChange}/>
  </DataState>;
  if(!projectRows)return <Panel className="business-table" title={tabs?undefined:view.title} extra={tabs?undefined:tools}>
    {tabs&&<BusinessDataTabs value={view.active} onChange={view.setActive} extra={tools}/>}
    {table}
    <AdvisorDrawer row={view.advisor} filter={filter} onClose={()=>view.setAdvisor(null)}/>
  </Panel>;
  return <Panel title="营销数据明细及归因分析" subtitle="点击数据行查看归因分析，再次点击恢复整体分析">
    <div className="project-analysis">
      <section className="business-table min-w-0">
        <SectionTabs<MarketingLevel> ariaLabel="营销数据明细维度" compact value={level}
          items={levelTabs} onChange={view.changeLevel}/>
        {tools}
        {table}
      </section>
      <ProjectAttribution rows={projectRows} filter={filter} selection={selection.current}
        loading={loading} error={error} retry={retry}/>
    </div>
  </Panel>;
}
