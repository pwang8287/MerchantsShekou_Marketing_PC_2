import {test} from 'node:test';
import assert from 'node:assert/strict';
import {records,projects} from '../src/mocks/data';
import {splitAdvisorRecords} from '../src/mocks/advisors';
import {summarize,filterRows,groupRows} from '../src/utils/metrics';
import {resolveStatisticsPeriod} from '../src/utils/statisticsPeriod';
import {buildKpis} from '../src/utils/buildKpis';
import {buildKpiTrend} from '../src/utils/kpiTrend';
import {conversionAttribution} from '../src/utils/conversionAttribution';
import {buildReceptionHistory} from '../src/utils/advisorReceptionMatrix';
import {matrixReplayPoints} from '../src/utils/matrixReplay';
import {channelAverageRow} from '../src/utils/channelAverage';
import {queryMockTable} from '../src/mocks/tableService';
import {csvFilename} from '../src/utils/export';
import type {DashboardFilter} from '../src/types';
const now=new Date(2026,10,11);
const base:DashboardFilter={organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],channel:'',customer:'',basis:'签约口径',periodType:'month',periodAnchor:'2026-11'};
const filter=resolveStatisticsPeriod(base,now);
test('卡片成本按当期费用除以到访组数、认购套数、签约套数，零分母缺省',()=>{
 const row={...records[0],period:'2026-11',fee:2,visits:20,visitPeople:32,subscriptionUnits:8,contracts:4};
 const month=resolveStatisticsPeriod({...base,periodType:'month',periodAnchor:'2026-11'},new Date(2026,11,1));
 const costs=(rows:typeof records)=>buildKpis(rows,month).map(k=>k.cost.value);
 assert.deepEqual(costs([row]),[1000,2500,5000]);
 assert.deepEqual(costs([{...row,fee:0}]),[0,0,0]);
 assert.deepEqual(costs([]),[null,null,null]);
});
test('月份按截止日统计，年周期覆盖年初至选择日期',()=>{
 assert.deepEqual(filter.metricDateRange,['2026-11-01','2026-11-11']);
 assert.deepEqual(resolveStatisticsPeriod({...base,periodType:'year',periodAnchor:'2025'},now).metricDateRange,['2025-01-01','2025-12-31']);
 const rows=filterRows(records,filter);assert.ok(rows.length>0);
 const s=summarize(rows);assert.ok(s.visitPeople>s.contracts);assert.ok(s.amount>0);
 assert.equal(buildKpis(records,filter).find(item=>item.key==='contracts')?.value,s.contracts.toLocaleString('zh-CN'));
});
test('顾问拆分所有加总与项目原始数据一致，且ID跨筛选保持稳定',()=>{
 const sample=records.filter(row=>row.project===projects[4].name&&row.period==='2026-11');
 const names=projects.map(item=>item.name).sort();
 const advisors=splitAdvisorRecords(sample,names),s=summarize(sample),a=summarize(advisors);
 for(const key of ['visitPeople','subscriptionUnits','contracts','amount'] as const)assert.equal(a[key],s[key]);
 assert.ok(Math.abs(a.fee-s.fee)<.0001);assert.equal(new Set(advisors.map(row=>row.advisorId)).size,5);
});
test('渠道包含其他且二级构成加总不重复；平均行转化率使用总数比值',()=>{
 const online=filterRows(records,{...filter,channel:'线上获客'});
 const groups=groupRows(online,'channelObject');assert.ok(groups.some(row=>row.name==='其他'));
 const total=summarize(online),avg=channelAverageRow(groups)!;
 assert.equal(avg.contracts,total.contracts/groups.length);assert.equal(avg.visitPeople,total.visitPeople/groups.length);
 assert.ok(Math.abs(avg.contracts/avg.visitPeople-total.contracts/total.visitPeople)<1e-10);
});
test('归因瀑布分项增减之和等于总增减；趋势按月12点、年3点',()=>{
 const result=conversionAttribution(records,filter,'visitPeople','channel','mom');
 assert.equal(result.items.reduce((sum,item)=>sum+item.delta,0),result.delta);
 assert.equal(buildKpiTrend({key:'visitPeople',mode:'cumulative',rows:records,filter}).points.length,12);
 assert.equal(buildKpiTrend({key:'visitPeople',mode:'cumulative',rows:records,filter:resolveStatisticsPeriod({...base,periodType:'year',periodAnchor:'2026'},now)}).points.length,3);
});
test('历史播放仅替换选中对象，其他对象位置不变',()=>{
 const frames=buildReceptionHistory(records,filter,'project',6),snapshot=frames[5].result.points;
 const selected=snapshot[0].name,result=matrixReplayPoints(snapshot,frames[0].result.points,selected);
 for(const point of result.filter(item=>item.name!==selected))assert.deepEqual(point,snapshot.find(item=>item.name===point.name));
 assert.notDeepEqual(frames[0].result.xEdges,frames[5].result.xEdges);
 assert.deepEqual(result.find(point=>point.name===selected),frames[0].result.points.find(point=>point.name===selected));
});
test('分页排序处理完整结果，筛选后总数正确；CSV使用导出时刻',()=>{
 const query={kind:'project' as const,filter,search:'',stage:'全部',page:1,pageSize:2,sortField:'amount',sortOrder:'descend' as const};
 const first=queryMockTable(query),second=queryMockTable({...query,page:2});
 assert.equal(first.total,30);assert.equal(first.items.length,2);assert.notEqual(first.items[0].id,second.items[0].id);assert.ok(first.items[1].amount>=second.items[0].amount);
 assert.equal(queryMockTable({...query,search:'深圳'}).total,2);
 assert.equal(csvFilename('项目数据明细',['深圳','全部'],new Date(2026,10,11,13,5,9)),'项目数据明细_深圳_全部_20261111130509.csv');
});
