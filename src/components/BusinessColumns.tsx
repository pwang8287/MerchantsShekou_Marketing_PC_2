import { RightOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { expenseColumns } from './ExpenseColumns';
import { Tag, Tooltip } from 'antd';
import type { BusinessRow,TableKind } from '../api/table';
import { fmt } from '../utils/metrics';
import { RatioBadge } from './ComparisonBadge';
import { projectDataColumns } from '../utils/projectDataTable';
import { formatProjectMetric } from '../utils/projectTableDisplay';
interface ColumnOptions {kind:TableKind;year:boolean;benchmark:number;open:(row:BusinessRow)=>void;}
const numeric=(key:keyof BusinessRow,title:string,digits=0):ColumnsType<BusinessRow>[number]=>({key,dataIndex:key,title,align:'right',sorter:true,render:(value:number|null)=>value==null?'-':fmt(value,digits)});
const projectNumeric=(key:keyof BusinessRow,title:string,unit:string,digits=0):ColumnsType<BusinessRow>[number]=>({...numeric(key,title,digits),render:(value:number|null)=>formatProjectMetric(value,unit,digits)});
export function businessColumns({kind,year,benchmark,open}:ColumnOptions):ColumnsType<BusinessRow>{
 const name:ColumnsType<BusinessRow>[number]={
   title:kind==='project'?'城市群 / 城市 / 项目':'顾问名称',key:'name',dataIndex:'name',width:200,ellipsis:true,
   render:(value:string,row)=>{
     if(kind==='self')return value;
     if(kind==='advisor')return <button className="link-button" onClick={()=>open(row)}>{value}</button>;
     return <span className="marketing-row-name">
       <Tooltip title={value}><span className="truncate">{value}</span></Tooltip>
       {!row.children?.length && <Tooltip title="查看项目详情">
         <button type="button" className="link-button" aria-label={value+'项目详情'}
           onClick={event=>{event.stopPropagation();open(row);}}><RightOutlined/></button>
       </Tooltip>}
     </span>;
   },
 };
 if(kind==='self')return singleLine([name,projectNumeric('recommendedVisits','推荐到访人数','人'),projectNumeric('recommendedContracts','推荐成交套数','套'),projectNumeric('referralConversion','转化率','%',2)]);
 if(kind==='advisor')return singleLine([name,{title:'项目',dataIndex:'project',key:'project',ellipsis:true,width:200},projectNumeric('amount','签约金额','万元',2),projectNumeric('visitPeople','接待人数','人'),projectNumeric('subscriptionUnits','认购套数','套'),projectNumeric('contracts','签约套数','套'),{...projectNumeric('visitConversion','到访至签约转化率','%',2),render:(value:number|null)=><RatioBadge value={value} benchmark={benchmark}/>},projectNumeric('revisitRate','复访率','%',2),projectNumeric('dealCycle','平均成交周期','天',2)]);
 const periodKey=year?'annualCompletion':'monthlyCompletion';
 const columns:ColumnsType<BusinessRow>=[{...name,width:240,fixed:'left'},{...projectNumeric(periodKey,`${year?'年度':'月度'}签约达成率`,'%',2)}];
 for(const col of projectDataColumns.filter(col=>col.key!=='annualCompletion')){
   if(col.key==='feeRate')columns.push(...expenseColumns());
   columns.push({...projectNumeric(col.key,col.label,col.unit,col.digits),...(col.key==='visitConversion'?{render:(value:number|null)=><RatioBadge value={value} benchmark={benchmark}/>}:{})});
 }
 columns.push({title:'项目阶段',key:'salesStatus',dataIndex:'salesStatus',render:(value?:string)=>!value?'—':<Tag>{value==='新开盘'?'新盘':value==='持续销售'?'持销':value}</Tag>});return singleLine(columns);
}

function singleLine(columns:ColumnsType<BusinessRow>):ColumnsType<BusinessRow>{
 return columns.map(column=>({...column,onHeaderCell:()=>({className:'project-column-heading'}),className:'project-metric-cell'}));
}
