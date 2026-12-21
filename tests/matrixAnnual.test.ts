import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { LineSeriesOption,ScatterSeriesOption } from 'echarts';
import { buildMatrixFrames } from '../src/utils/matrixFrames';
import { buildAdvisorReceptionMatrix,buildReceptionHistory } from '../src/utils/advisorReceptionMatrix';
import { matrixOption } from '../src/charts/matrixOption';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import { matrixReplayPoints } from '../src/utils/matrixReplay';
import { records } from '../src/mocks/data';
import type { DashboardFilter } from '../src/types';
import type { MatrixPlaybackState } from '../src/hooks/useMatrixPlayback';
const annual:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:'',channel:'',customer:'',basis:'签约口径',period:['2026-01','2026-11'],periodType:'year',periodAnchor:'2026'},new Date(2026,10,11));
test('年周期只有年度汇总快照，顾问与项目都不回退到末月统计',()=>{
 for(const dimension of ['project','advisor'] as const){
  const frames=buildMatrixFrames(records,annual,dimension,6);
  assert.equal(frames.length,1);assert.equal(frames[0].month,'2026年');
  assert.deepEqual(frames[0].result,buildAdvisorReceptionMatrix(records,annual,dimension));
  const month=buildReceptionHistory(records,annual,dimension,1)[0];
  assert.ok(frames[0].result.points[0].current.visitPeople>month.result.points.find(point=>point.name===frames[0].result.points[0].name)!.current.visitPeople);
  assert.deepEqual(buildMatrixFrames(records,annual,dimension,3),frames);
 }
});
test('年度点击气泡不会生成轨迹或T-X标记；月度轨迹节点为实心圆',()=>{
 const documentDescriptor=Object.getOwnPropertyDescriptor(globalThis,'document');
 const styleDescriptor=Object.getOwnPropertyDescriptor(globalThis,'getComputedStyle');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{}}});
 Object.defineProperty(globalThis,'getComputedStyle',{configurable:true,value:()=>({getPropertyValue:(name:string)=>name==='--matrix-trajectory-point-size'?'8px':name.startsWith('--font-size')?'12px':'currentColor'})});
 try{
  for(const playbackEnabled of [false,true]){
   const filter=playbackEnabled?resolveStatisticsPeriod({...annual,periodType:'month',periodAnchor:'2026-11'},new Date(2026,10,11)):annual;
   const frames=buildMatrixFrames(records,filter,'project',6),snapshot=frames[frames.length-1].result,selected=snapshot.points[0].name;
   const state:MatrixPlaybackState={count:playbackEnabled?6:1,setCount:()=>{},selected,frame:playbackEnabled?1:0,playing:false,playbackEnabled,snapshot,allPoints:snapshot.points,points:playbackEnabled?matrixReplayPoints(snapshot.points,frames[1].result.points,selected):snapshot.points,history:frames.map(frame=>({month:frame.month,point:frame.result.points.find(point=>point.name===selected)})),select:()=>{},play:()=>{},seek:()=>{}};
   for(const dimension of ['project','advisor'] as const){
    const feeOption=matrixOption(state,'fee',[],dimension);
    const scatter=(feeOption.series as ScatterSeriesOption[])[1];
    const diameter=scatter.symbolSize as (value:unknown,params:{data:unknown})=>number;
    const max=Math.max(1,...state.allPoints.map(point=>point.current.fee));
    for(const point of state.points){
     const expected=16+Math.sqrt(point.current.fee/max)*44;
     assert.equal(diameter(null,{data:{point}}),expected);
     const filtered=matrixOption({...state,points:[point]},'fee',[],dimension);
     const filteredSize=(filtered.series as ScatterSeriesOption[])[1].symbolSize as typeof diameter;
     assert.equal(filteredSize(null,{data:{point}}),expected);
    }
    if(playbackEnabled){
     const playing=matrixOption({...state,playing:true},'fee',[],dimension);
     const movingSize=(playing.series as ScatterSeriesOption[])[1].symbolSize as typeof diameter;
     assert.equal(movingSize(null,{data:{point:state.points.find(p=>p.name===selected)}}),10);
    }
   }
   const option=matrixOption(state,'amount',[],'project');
   const series=option.series as [LineSeriesOption,ScatterSeriesOption];
   assert.equal(series[0].symbol,'circle');
   assert.equal(series[0].data?.length,playbackEnabled?2:0);
   if(playbackEnabled){const size=series[0].symbolSize as (value:unknown,params:{dataIndex:number})=>number;assert.equal(size(null,{dataIndex:0}),8);assert.equal(size(null,{dataIndex:1}),0);}
   if(!playbackEnabled)for(const point of series[1].data||[])assert.equal((point as {label:{show:boolean}}).label.show,false);
  }
 }finally{
  if(documentDescriptor)Object.defineProperty(globalThis,'document',documentDescriptor);else Reflect.deleteProperty(globalThis,'document');
  if(styleDescriptor)Object.defineProperty(globalThis,'getComputedStyle',styleDescriptor);else Reflect.deleteProperty(globalThis,'getComputedStyle');
 }
});
