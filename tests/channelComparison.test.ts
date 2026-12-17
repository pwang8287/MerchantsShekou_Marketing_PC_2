import { test } from 'node:test';
import assert from 'node:assert/strict';
import { records,projects } from '../src/mocks/data';
import { buildChannelComparison } from '../src/utils/channelComparison';
import { buildAdvisorDataRows } from '../src/utils/advisorData';
import { channelRankingRows } from '../src/utils/channelRanking';
import { comparisonChannelRows } from '../src/utils/channelBenchmark';
import { filterRows,summarize } from '../src/utils/metrics';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import type { DashboardFilter } from '../src/types';
const filter:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:projects[1].name,period:['2026-11','2026-11'],channel:'',customer:'',basis:'签约口径',periodType:'month',periodAnchor:'2026-11'},new Date(2026,10,11));
const metrics=['visitPeople','subscriptionUnits','contracts'] as const;
function sumValues(items:{average?:boolean}[],values:(number|null)[]){return values.reduce<number>((sum,value,index)=>sum+(items[index].average?0:value??0),0);}
test('项目渠道顾问三环节逐项与顾问清单一致，合计回到渠道总量',()=>{
 for(const channel of ['自然到访','线上获客']){
  const expected=buildAdvisorDataRows(records,{...filter,channel});
  for(const metric of metrics){
   const result=buildChannelComparison(records,filter,channel,metric,'advisor');
   assert.equal(result.items.filter(item=>!item.average).length,5);
   assert.equal(result.series.length,3);
   const lookup=new Map(expected.map(row=>[row.name,row[metric]]));
   result.items.forEach((item,index)=>{if(!item.average)assert.equal(result.series[0].values[index],lookup.get(item.name));});
   assert.equal(sumValues(result.items,result.series[0].values),summarize(filterRows(records,{...filter,channel}))[metric]);
   for(const [index,mode] of [[1,'mom'],[2,'yoy']] as const){
    const total=summarize(comparisonChannelRows(records,filter,channel,mode)||[])[metric];
    assert.equal(sumValues(result.items,result.series[index].values),total);
   }
   const averageIndex=result.items.findIndex(item=>item.average);
   assert.equal(result.series[0].values[averageIndex],result.items[averageIndex].value);
  }
 }
});
test('季度、年度、自定义范围沿用当前筛选，不误加上个月系列',()=>{
 const filters=[resolveStatisticsPeriod({...filter,periodType:'quarter',periodAnchor:'2026-Q3'},new Date(2026,10,11)),resolveStatisticsPeriod({...filter,periodType:'year',periodAnchor:'2026'},new Date(2026,10,11)),{...filter,periodType:'custom' as const,period:['2026-11','2026-11'] as [string,string],metricDateRange:['2026-11-03','2026-11-07'] as [string,string],metricDate:'2026-11-07'}];
 for(const scope of filters){
  const result=buildChannelComparison(records,scope,'自然到访','contracts','advisor');
  assert.deepEqual(result.series.map(series=>series.name),['本期值','去年同期值']);
  assert.equal(sumValues(result.items,result.series[0].values),summarize(filterRows(records,{...scope,channel:'自然到访'})).contracts);
 }
});
test('真实顾问事实直接聚合；缺失同期不伪造零，空渠道为空',()=>{
 const source=records.find(row=>row.project===filter.project&&row.period==='2026-11'&&row.channel==='自然到访')!;
 const facts=[{...source,id:'advisor-a',advisorId:'a',advisor:'顾问甲',contracts:7},{...source,id:'advisor-b',advisorId:'b',advisor:'顾问乙',contracts:2}];
 const scope={...filter,metricDateRange:['2026-11-01','2026-11-30'] as [string,string],metricDate:'2026-11-30'};
 const result=buildChannelComparison(facts,scope,'自然到访','contracts','advisor');
 assert.deepEqual(result.items.filter(item=>!item.average).map(item=>item.name),['顾问甲','顾问乙']);
 assert.equal(sumValues(result.items,result.series[0].values),9);
 assert.ok(result.series.slice(1).every(series=>series.values.every(value=>value===null)));
 assert.deepEqual(buildChannelComparison(facts,scope,'线上获客','contracts','advisor').items,[]);
 const zero=buildChannelComparison(facts.map(row=>({...row,contracts:0})),scope,'自然到访','contracts','advisor');
 assert.ok(zero.series[0].values.every(value=>value===0));
});
test('首页组织比较继续复用现有分组，当前值与均值不变',()=>{
 for(const dimension of ['group','organization','project'] as const){
  const scope={...filter,project:''},source=filterRows(records,{...scope,channel:'自然到访'});
  const expected=channelRankingRows(source,dimension,'contracts');
  const result=buildChannelComparison(records,scope,'自然到访','contracts',dimension);
  assert.deepEqual(result.items.filter(item=>!item.average).map(item=>({name:item.name,value:item.value})),expected);
  assert.equal(sumValues(result.items,result.series[0].values),summarize(source).contracts);
 }
});
