import { isProjectOnly } from '../src/utils/matrixYAxis';
import { buildMatrixFrames } from '../src/utils/matrixFrames';
import { matrixTooltip } from '../src/charts/matrixTooltip';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMatrixAxis,projectMatrixValue,matrixAxisInset } from '../src/utils/matrixScale';
import { buildAdvisorReceptionMatrix,buildReceptionHistory } from '../src/utils/advisorReceptionMatrix';
import { matrixReplayPoints } from '../src/utils/matrixReplay';
import { records } from '../src/mocks/data';
import type { DashboardFilter,MarketingPerformanceMetric } from '../src/types';
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const filter:DashboardFilter={organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],periodType:'month',periodAnchor:'2026-11',metricDateRange:['2026-11-01','2026-11-30'],metricDate:'2026-11-30',channel:'',customer:'',basis:'签约口径'};
function facts(period:string,people:number[],contracts:number[]):MarketingPerformanceMetric[]{
 return people.map((visitPeople,index)=>({...records[0],id:`${period}-${index}`,period,project:`项目${index}`,advisor:`顾问${index}`,advisorId:`a${index}`,channel:'自然到访',visitPeople,visits:visitPeople,subscriptionUnits:contracts[index],subscriptions:contracts[index],contracts:contracts[index]}));
}
test('最大最小归一化后按排序位置插值取1/3与2/3，边界留白不移动分位点',()=>{
 const values=[30,10,70,20],axis=buildMatrixAxis(values,.25),unbuffered=buildMatrixAxis(values,0);
 close(axis.min,10);close(axis.max,70);close(axis.edges[1],20);close(axis.edges[2],30);
 close(axis.edges[1],unbuffered.edges[1]);close(axis.edges[2],unbuffered.edges[2]);
 close(projectMatrixValue(10,axis).normalized,0);close(projectMatrixValue(70,axis).normalized,1);
 close(projectMatrixValue(20,axis).position,1);close(projectMatrixValue(30,axis).position,2);
 close(projectMatrixValue(10,axis).position,.25);close(projectMatrixValue(70,axis).position,2.75);
});
test('线性缩放不改变标准化位置；极端分布最大气泡也有完整内边距',()=>{
 const values=[1,2,3,900],axis=buildMatrixAxis(values),shifted=buildMatrixAxis(values.map(value=>value*20+500));
 values.forEach((value,index)=>close(projectMatrixValue(value,axis).position,projectMatrixValue(values[index]*20+500,shifted).position));
 const plotHeight=520-38-76,maxRadius=30+.75;
 for(const value of values){const position=projectMatrixValue(value,axis).position;assert.ok(position/3*plotHeight>=maxRadius);assert.ok((3-position)/3*plotHeight>=maxRadius);}
});
test('并列值不按对象编号拆开，常数、单对象和空集无除零或NaN',()=>{
 const tied=buildMatrixAxis([0,0,0,5,10,10]);
 assert.equal(projectMatrixValue(0,tied).normalized,0);
 const tiedPoints=buildAdvisorReceptionMatrix(facts('2026-11',[100,100,100,100],[0,0,0,20]),filter,'project').points.filter(point=>point.current.contracts===0);
 assert.equal(new Set(tiedPoints.map(point=>point.plotX)).size,1);
 assert.equal(new Set(tiedPoints.map(point=>point.cell.col)).size,1);
 for(const values of [[],[7],[7,7,7]]){
  const axis=buildMatrixAxis(values),point=projectMatrixValue(7,axis);
  assert.deepEqual(point,{normalized:.5,position:1.5,band:1});assert.ok(axis.edges.every(Number.isFinite));
 }
});
test('历史按所属期全量对象分区，相同原值在排名变化后可以移动格子',()=>{
 const rows=[...facts('2026-10',[50,100,150],[10,30,60]),...facts('2026-11',[150,50,100],[30,2,10])];
 const frames=buildReceptionHistory(rows,filter,'project',2),historical=frames[0].result,current=frames[1].result;
 const previousPoint=historical.points.find(point=>point.group==='项目0')!,currentPoint=current.points.find(point=>point.group==='项目0')!;
 close(previousPoint.plotY,.228);close(currentPoint.plotY,2.772);
 close(previousPoint.x,currentPoint.x);close(previousPoint.plotX,matrixAxisInset.x);close(currentPoint.plotX,3-matrixAxisInset.x);
 assert.notDeepEqual(historical.yEdges,current.yEdges);
 const standalone=buildAdvisorReceptionMatrix(rows,{...filter,period:['2026-10','2026-10'],periodAnchor:'2026-10',metricDateRange:['2026-10-01','2026-10-31'],metricDate:'2026-10-31'},'project');
 assert.deepEqual(historical,standalone);
 const replay=matrixReplayPoints(current.points,historical.points,previousPoint.name);
 assert.deepEqual(replay.find(point=>point.name===previousPoint.name),previousPoint);
});
test('回放窗口长度和当前数据改变不重算历史坐标，项目和顾问适用同一规则',()=>{
 const rows=[...facts('2026-10',[60,120,180],[6,30,90]),...facts('2026-11',[90,180,270],[9,45,135])];
 for(const dimension of ['project','advisor'] as const){
  const short=buildReceptionHistory(rows,filter,dimension,2),long=buildReceptionHistory(rows,filter,dimension,6);
  assert.deepEqual(short[0].result,long[4].result);assert.deepEqual(short[1].result,long[5].result);
  const changed=buildReceptionHistory(rows.map(row=>row.period==='2026-11'?{...row,contracts:row.contracts*2,visitPeople:row.visitPeople*3}:row),filter,dimension,2);
  assert.deepEqual(short[0].result,changed[0].result);
  const shown=short[1].result.points.filter(point=>point.group==='项目0');assert.equal(shown.length,1);
  assert.equal(shown[0].plotX,short[1].result.points.find(point=>point.group==='项目0')!.plotX);
 }
});

test('最窄支持布局中按气泡半径紧贴外边，水平与竖直分位点仍在1和2',()=>{
 for(const [inset,span] of [[matrixAxisInset.x,835],[matrixAxisInset.y,406]]){
  const axis=buildMatrixAxis([0,2,7,900],inset),plain=buildMatrixAxis([0,2,7,900],0);
  const min=projectMatrixValue(0,axis).position,max=projectMatrixValue(900,axis).position;
  assert.ok(min/3*span>=30.75);assert.ok((3-max)/3*span>=30.75);
  assert.ok(min/3*span<32);assert.ok((3-max)/3*span<32);
  close(axis.edges[1],plain.edges[1]);close(axis.edges[2],plain.edges[2]);
 }
});

test('任一项目专属指标选中时隐藏顾问九宫格',()=>{
 assert.equal(isProjectOnly('amount','dailyPeople'),false);
 assert.equal(isProjectOnly('fee','dailyPeople'),true);
 assert.equal(isProjectOnly('amount','feeRate'),true);
 assert.equal(isProjectOnly('fee','feeRate'),true);
});

test('营销费率按各期汇总费用与签约金额计算，零金额只在费率模式排除',()=>{
 const rows=['2026-10','2026-11'].flatMap((period,i)=>
  facts(period,[30,30,30],[1,1,0]).map((row,j)=>({
   ...row,project:j===2?'无签约':'项目',amount:[100,300,0][j],fee:[4,4+i*4,1][j],
  })));
 const frames=buildMatrixFrames(rows,filter,'project',2,'feeRate');
 assert.deepEqual(frames.map(frame=>frame.result.points.map(p=>p.y)),[[2],[3]]);
 const latest=frames[1].result;
 assert.equal(latest.excluded[0].name,'无签约');
 assert.equal(latest.points[0].cell.name,'中费率中转化');
 const tooltip=matrixTooltip(latest.points[0],frames[1].month,'fee','project',latest.yMetric);
 assert.match(tooltip,/营销费率.*3\.00%/);
 assert.doesNotMatch(tooltip,/日均接待人数/);
 assert.equal(buildAdvisorReceptionMatrix(rows,filter,'project').points.length,2);
 const annual:DashboardFilter={...filter,periodType:'year',period:['2026-10','2026-11'],metricDateRange:['2026-10-01','2026-11-30']};
 const year=buildMatrixFrames(rows,annual,'project',2,'feeRate');
 assert.equal(year[0].result.points[0].y,2.5);
});
