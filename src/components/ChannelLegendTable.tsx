import { useMemo } from 'react';
import { ContainedTable } from './ContainedTable';
import { compactSortColumns } from './CompactSortColumns';
import type { ColumnsType } from 'antd/es/table';
import type { AggregateRow } from '../types';
import { fmt } from '../utils/metrics';
import { formatProjectMetric } from '../utils/projectTableDisplay';
import { RatioBadge } from './ComparisonBadge';
import { channelAverageRow,averageChannelValue,isChannelAverage } from '../utils/channelAverage';
import { palette } from '../utils/theme';
import type { ConversionStageKey } from '../utils/conversionAttribution';
interface ChannelLegendTableProps {rows:AggregateRow[];metric:ConversionStageKey;active:string;onHover:(name:string)=>void;onLeave:()=>void;onOpen?:(name:string)=>void;secondary?:boolean;national?:AggregateRow[];}
const costTitles={visitPeople:'单组到访成本',subscriptionUnits:'单套认购获客成本',contracts:'单套签约获客成本'};
const labels={visitPeople:'到访人数',subscriptionUnits:'认购套数',contracts:'签约套数'};
const units:Partial<Record<keyof AggregateRow,string>>={visitPeople:'人',subscriptionUnits:'套',contracts:'套'};
const ratio=(a:number,b:number)=>b?a/b*100:null;
const feeChannels = new Set(['中介分销','线上获客','全民营销']);

function marketingFeeColumn(rows:AggregateRow[]):ColumnsType<AggregateRow>[number] {
  const amount = (row:AggregateRow) => feeChannels.has(row.name) && Number.isFinite(row.fee) ? row.fee : null;
  const mean = averageChannelValue(rows,amount);
  const value = (row:AggregateRow) => isChannelAverage(row) ? mean : amount(row);
  return {
    title:'营销费用（万元）',key:'fee',align:'right',
    render:(_,row)=>{
      const fee = value(row);
      return fee === null ? '—' : fmt(fee,2);
    },
    sorter:(a,b,order)=>{
      const left = value(a), right = value(b);
      if (isChannelAverage(a) || isChannelAverage(b)) {
        return (Number(isChannelAverage(a))-Number(isChannelAverage(b))) * (order==='descend'?-1:1);
      }
      if (left === null || right === null) {
        return (Number(left===null)-Number(right===null)) * (order==='descend'?-1:1);
      }
      return left-right;
    },
  };
}

export function ChannelLegendTable({rows,metric,active,onHover,onLeave,onOpen,secondary,national}:ChannelLegendTableProps){
 const average=channelAverageRow(rows),total=rows.reduce((s,row)=>s+row[metric],0),totalVisits=rows.reduce((s,r)=>s+r.visitPeople,0),totalContracts=rows.reduce((s,r)=>s+r.contracts,0);
 const benchmark=ratio(totalContracts,totalVisits)||0;
 const columns=useMemo<ColumnsType<AggregateRow>>(()=>{
 const numeric=(key:keyof AggregateRow,title:string):ColumnsType<AggregateRow>[number]=>({title,key,dataIndex:key,align:'right',sorter:(a,b)=>Number(a[key])-Number(b[key]),render:(value:number,row)=>formatProjectMetric(value,units[key]||'',row.name==='平均值'?2:0)});
 const result:ColumnsType<AggregateRow>=[{title:secondary?'二级渠道':'渠道',dataIndex:'name',key:'name',fixed:'left',width:secondary?100:110,render:(name:string)=>name==='平均值'?name:<span><span className="color-dot" ref={element=>{if(element)element.style.setProperty('--city-color',palette()[rows.findIndex(r=>r.name===name)%7]);}}/>{onOpen?<button className="link-button" onClick={()=>onOpen(name)}>{name}</button>:name}</span>}];
 result.push(numeric(metric,labels[metric]));
 result.push({title:secondary?'到访占比':'渠道占比',key:'share',align:'right',sorter:(a,b)=>a[metric]-b[metric],render:(_,row)=>row.name==='平均值'?'-':`${fmt(row[metric]/(total||1)*100,1)}%`});
 if(!secondary && metric==='contracts')result.push(marketingFeeColumn(rows));
 if(secondary)result.push(numeric('subscriptionUnits','认购套数'),numeric('contracts','签约套数'));
 const unitCost=(row:AggregateRow)=>row[secondary?'contracts':metric]?row.fee*10000/row[secondary?'contracts':metric]:null;
 const cost=(row:AggregateRow)=>row.name==='平均值'?averageChannelValue(rows,unitCost):unitCost(row);
 result.push({title:secondary?'单套获客成本':costTitles[metric],key:'cost',align:'right',sorter:(a,b)=>(cost(a)||0)-(cost(b)||0),render:(_,row)=>formatProjectMetric(cost(row),secondary||metric==='contracts'||metric==='subscriptionUnits'?'元/套':'元/组',2)});
 const addRate=(title:string,key:string,numerator:'contracts'|'visitPeople'|'subscriptionUnits',denominator:'visitPeople'|'subscriptionUnits')=>result.push({title,key,align:'right',sorter:(a,b)=>(ratio(a[numerator],a[denominator])||0)-(ratio(b[numerator],b[denominator])||0),render:(_,row)=><RatioBadge digits={row.name==='平均值'?2:1} value={ratio(row[numerator],row[denominator])} benchmark={ratio(rows.reduce((sum,item)=>sum+item[numerator],0),rows.reduce((sum,item)=>sum+item[denominator],0))||0}/>});
 if(secondary || metric==='visitPeople')addRate('到访至签约转化率','visitConversion','contracts','visitPeople');
 else if(metric==='subscriptionUnits')addRate('到访至认购转化率','conversion','subscriptionUnits','visitPeople');
 else if(metric==='contracts'){addRate('认购至签约转化率','conversion','contracts','subscriptionUnits');addRate('到访至签约转化率','visitConversion','contracts','visitPeople');}
 if(national)result.push({title:'全国转化率',key:'national',align:'right',render:(_,row)=>{const item=national.find(r=>r.name===row.name);return item?fmt((ratio(item.contracts,item.visitPeople)||0),1)+'%':'-';}});
 return compactSortColumns(result.map(column=>({...column,className:'unit-metric-cell channel-table-cell',onHeaderCell:()=>({className:'unit-column-heading'})}))); 
 },[rows,metric,total,secondary,benchmark,onOpen,national]);
 return <ContainedTable<AggregateRow> className="channel-legend-table" size="small" tableLayout="auto" rowKey="name" columns={columns} dataSource={average?[...rows,average]:rows} pagination={false} rowClassName={row=>`channel-table-row ${row.name==='平均值'?'channel-average-row':active===row.name?'channel-row-active':''}`} onRow={row=>({onMouseEnter:()=>row.name!=='平均值'&&onHover(row.name),onMouseLeave:onLeave})}/>;
}
