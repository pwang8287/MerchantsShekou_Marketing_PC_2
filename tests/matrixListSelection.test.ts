import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import type { LineSeriesOption,ScatterSeriesOption } from 'echarts';
import { useMatrixPlayback,type MatrixPlaybackState } from '../src/hooks/useMatrixPlayback';
import { matrixOption } from '../src/charts/matrixOption';
import { records } from '../src/mocks/data';
import { resolveStatisticsPeriod } from '../src/utils/statisticsPeriod';
import type { DashboardFilter } from '../src/types';
const filter:DashboardFilter=resolveStatisticsPeriod({organization:'',region:'',city:'',project:'',channel:'',customer:'',basis:'签约口径',period:['2026-11','2026-11'],periodType:'month',periodAnchor:'2026-11'},new Date(2026,10,11));
function controlled(project:string,scope=filter):MatrixPlaybackState{
 let captured:MatrixPlaybackState|undefined;
 function Probe(){captured=useMatrixPlayback(records,scope,'project','',project);return null;}
 renderToString(createElement(Probe));
 if(!captured)throw new Error('未读取到九宫格状态');
 return captured;
}
test('外部项目选择直接控制气泡选中及历史对象，切换／清空不重算分区',()=>{
 const initial=controlled(''),first=initial.points[0].name,second=initial.points[1].name;
 for(const project of [first,second,'']){
  const state=controlled(project);assert.equal(state.selected,project);
  assert.deepEqual(state.snapshot?.xEdges,initial.snapshot?.xEdges);assert.deepEqual(state.snapshot?.yEdges,initial.snapshot?.yEdges);
  assert.deepEqual(state.points.map(point=>[point.name,point.plotX,point.plotY]).sort(),initial.points.map(point=>[point.name,point.plotX,point.plotY]).sort());
  assert.ok(state.history.every(frame=>project?frame.point?.name===project:frame.point===undefined));
 }
 assert.equal(controlled('不存在的项目').selected,'');
});
test('列表选中产生与点击相同的突出及轨迹，年度仍只突出不画轨迹',()=>{
 const documentDescriptor=Object.getOwnPropertyDescriptor(globalThis,'document'),styleDescriptor=Object.getOwnPropertyDescriptor(globalThis,'getComputedStyle');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{}}});
 Object.defineProperty(globalThis,'getComputedStyle',{configurable:true,value:()=>({getPropertyValue:(name:string)=>name==='--matrix-trajectory-point-size'?'8px':name.startsWith('--font-size')?'12px':'currentColor'})});
 try{
  const selected=controlled('').points[0].name;
  const annual=resolveStatisticsPeriod({...filter,periodType:'year',periodAnchor:'2026'},new Date(2026,10,11));
  for(const [scope,selection] of [[filter,selected],[filter,''],[annual,selected]] as const){
   const state=controlled(selection,scope),option=matrixOption(state,'amount',[],'project');
   const series=option.series as [LineSeriesOption,ScatterSeriesOption];
   const bubbles=series[1].data as {name:string;itemStyle:{opacity:number}}[];
   assert.equal(series[0].data?.length,scope.periodType==='year'||!selection?0:6);
   if(selection){const opacity=bubbles.find(point=>point.name===selection)!.itemStyle.opacity;assert.ok(bubbles.filter(point=>point.name!==selection).every(point=>point.itemStyle.opacity<opacity));}
   else assert.ok(bubbles.every(point=>point.itemStyle.opacity===.84));
  }
 }finally{
  if(documentDescriptor)Object.defineProperty(globalThis,'document',documentDescriptor);else Reflect.deleteProperty(globalThis,'document');
  if(styleDescriptor)Object.defineProperty(globalThis,'getComputedStyle',styleDescriptor);else Reflect.deleteProperty(globalThis,'getComputedStyle');
 }
});
