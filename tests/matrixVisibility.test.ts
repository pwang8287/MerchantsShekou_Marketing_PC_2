import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement,useRef } from 'react';
import { renderToString } from 'react-dom/server';
import { records } from '../src/mocks/data';
import { useMatrixFilters,type MatrixFiltersState,type BubbleSize } from '../src/hooks/useMatrixFilters';
import { useMatrixPlayback,type MatrixPlaybackState } from '../src/hooks/useMatrixPlayback';
import { buildMatrixFrames } from '../src/utils/matrixFrames';
import { resolveMatrixChannel,matrixAnalysisFilter,matrixPopulation,matrixChannelOptions } from '../src/utils/matrixChannels';
import { useMatrixChannelStore } from '../src/stores/matrixChannel';
import { matrixOption } from '../src/charts/matrixOption';
import { queryMockTable } from '../src/mocks/tableService';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import type { DashboardFilter } from '../src/types';
import type { MatrixVisibility } from '../src/utils/matrixVisibility';
const filter:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:'',channel:'',customer:'',basis:'签约口径',period:['2026-11','2026-11'],periodType:'month',periodAnchor:'2026-11'},new Date(2026,10,11));
function filtered(visibility:MatrixVisibility,size:BubbleSize='amount'):MatrixFiltersState{
 let captured:MatrixFiltersState|undefined;
 function Probe(){
  const state=useMatrixFilters(records,filter);captured=state;
  if(state.tier!==visibility.tier)state.setTier(visibility.tier);
  if(state.stage!==visibility.stage)state.setStage(visibility.stage);
  if(state.city!==visibility.city)state.setCity(visibility.city);
  if(state.size!==size)state.setSize(size);
  return null;
 }
 renderToString(createElement(Probe));if(!captured)throw new Error('未获取筛选状态');return captured;
}
function playback(state:MatrixFiltersState,advisor=false):MatrixPlaybackState{
 let captured:MatrixPlaybackState|undefined;
 function Probe(){captured=useMatrixPlayback(advisor?state.advisorRows:state.population,state.analysisFilter,advisor?'advisor':'project','',undefined,state.visibleProjects);return null;}
 renderToString(createElement(Probe));if(!captured)throw new Error('未获取图表状态');return captured;
}
test('城市群组、城市及阶段仅影响可见对象，不改变项目／顾问分区和历史位置',()=>{
 const all=filtered({tier:'全部',city:'',stage:'全部'});
 const scopes=[{tier:'一线城市',city:'',stage:'全部'},{tier:'全部',city:'杭州',stage:'全部'},{tier:'全部',city:'',stage:'新开盘'},{tier:'新一线城市',city:'',stage:'尾盘'},{tier:'三四线城市',city:'',stage:'全部'}];
 for(const visibility of scopes){
  const state=filtered(visibility);assert.deepEqual(state.population,all.population);
  assert.equal(state.list.length,state.visibleProjects.length);
  for(const advisor of [false,true]){
   const base=playback(all,advisor),shown=playback(state,advisor);
   assert.deepEqual(shown.snapshot?.xEdges,base.snapshot?.xEdges);assert.deepEqual(shown.snapshot?.yEdges,base.snapshot?.yEdges);
   assert.equal(shown.allPoints.length,base.allPoints.length);
   for(const point of shown.points){assert.ok(state.visibleProjects.includes(point.group));const original=base.points.find(item=>item.name===point.name)!;assert.deepEqual([point.plotX,point.plotY,point.normalizedX,point.normalizedY,point.current.amount],[original.plotX,original.plotY,original.normalizedX,original.normalizedY,original.current.amount]);}
   const frames=buildMatrixFrames(advisor?state.advisorRows:state.population,state.analysisFilter,advisor?'advisor':'project',3);
   const original=buildMatrixFrames(advisor?all.advisorRows:all.population,all.analysisFilter,advisor?'advisor':'project',3);
   assert.deepEqual(frames.map(frame=>frame.result.points.map(point=>[point.name,point.plotX,point.plotY])),original.map(frame=>frame.result.points.map(point=>[point.name,point.plotX,point.plotY])));
  }
 }
});
test('筛选隐藏最大气泡后保留其余气泡大小，全空对象不泄露顾问清单',()=>{
 const documentDescriptor=Object.getOwnPropertyDescriptor(globalThis,'document'),styleDescriptor=Object.getOwnPropertyDescriptor(globalThis,'getComputedStyle');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{}}});
 Object.defineProperty(globalThis,'getComputedStyle',{configurable:true,value:()=>({getPropertyValue:(name:string)=>name==='--matrix-trajectory-point-size'?'8px':name.startsWith('--font-size')?'12px':'currentColor'})});
 try{
  const all=filtered({tier:'全部',city:'',stage:'全部'}),state=filtered({tier:'全部',city:'杭州',stage:'全部'});
  const base=playback(all),shown=playback(state);
  const size=(value:MatrixPlaybackState)=>{const option=matrixOption(value,'amount',[],'project');return (option.series as {symbolSize:(value:unknown,params:{data:{point:unknown}})=>number}[])[1].symbolSize;};
  for(const point of shown.points)assert.equal(size(base)(null,{data:{point}}),size(shown)(null,{data:{point}}));
  const empty=filtered({tier:'三四线城市',city:'',stage:'全部'});assert.equal(playback(empty).points.length,0);
  assert.equal(queryMockTable({kind:'advisor',filter,search:'',stage:'全部',page:1,pageSize:20,sortField:'amount',sortOrder:'descend',projects:empty.visibleProjects}).total,0);
 }finally{
  if(documentDescriptor)Object.defineProperty(globalThis,'document',documentDescriptor);else Reflect.deleteProperty(globalThis,'document');
  if(styleDescriptor)Object.defineProperty(globalThis,'getComputedStyle',styleDescriptor);else Reflect.deleteProperty(globalThis,'getComputedStyle');
 }
});
test('渠道树父级与二级渠道映射原口径，渠道变化仍更新统计与坐标',()=>{
 const base=buildMatrixFrames(records,filter,'project',3)[2].result;
 for(const value of ['offline','online','channel:broker','object:online-douyin']){
  const selection=resolveMatrixChannel(value),scope=matrixAnalysisFilter(filter,selection),population=matrixPopulation(records,selection);
  const current=buildMatrixFrames(population,scope,'project',3)[2].result;
  assert.ok(current.points.length);assert.notDeepEqual(current.yEdges,base.yEdges);
  assert.ok(current.points.every(point=>point.records.every(row=>selection.channelGroup==='线上渠道'?row.channel==='线上获客':row.channel!=='线上获客')));
  if(selection.subChannel)assert.ok(current.points.every(point=>point.records.every(row=>selection.channelGroup==='线上渠道'?row.channelObjectId===selection.subChannel:row.channel===selection.subChannel)));
 }
 assert.equal(matrixChannelOptions[0].value,'all');assert.equal(matrixChannelOptions[0].children?.length,2);
 useMatrixChannelStore.getState().setSelection('object:online-douyin');assert.equal(useMatrixChannelStore.getState().subChannel,'online-douyin');
 useMatrixChannelStore.getState().reset();assert.equal(useMatrixChannelStore.getState().selection,'all');
 assert.deepEqual(resolveMatrixChannel('unknown'),resolveMatrixChannel('all'));
});

test('仍满足可见条件的已选项目不因切换城市群组、城市或阶段被清空',()=>{
 for(const action of ['tier','city','stage']){
  let captured:MatrixFiltersState|undefined;
  function Probe(){
   const state=useMatrixFilters(records,filter),phase=useRef(0);captured=state;
   if(phase.current===0){phase.current=1;state.setProject('上海·招商苏河玺');}
   else if(phase.current===1){phase.current=2;if(action==='tier')state.setTier('一线城市');if(action==='city')state.setCity('上海');if(action==='stage')state.setStage('新开盘');}
   return null;
  }
  renderToString(createElement(Probe));assert.equal(captured?.project,'上海·招商苏河玺');
 }
});
