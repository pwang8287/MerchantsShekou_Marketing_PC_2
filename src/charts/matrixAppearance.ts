import { matrixRegionName,type MatrixYMetric } from '../utils/matrixYAxis';
import type { EChartsOption,ScatterSeriesOption } from 'echarts';
import { fontSize,token } from '../utils/theme';
import { fmt } from '../utils/metrics';
import { chartBase } from './common';
export function matrixAxes(xEdges:number[],yEdges:number[],yMetric:MatrixYMetric='dailyPeople'):Pick<EChartsOption,'grid'|'xAxis'|'yAxis'|'graphic'>{
 const axis={type:'value' as const,z:10,min:0,max:3,interval:1,
  axisLine:{show:true,lineStyle:{color:token('color-matrix-axis'),type:'solid' as const,width:1}},
  axisTick:{show:true,length:6,lineStyle:{color:token('color-matrix-axis'),width:1}},
  splitLine:{show:false}};
 const label={fontSize:fontSize('xs'),color:token('color-matrix-label')};
 const name={fontSize:fontSize('xs'),fontWeight:600,color:token('color-text')};
 return {grid:{left:76,right:28,top:38,bottom:76},
  graphic:[{id:'matrix-x-title',type:'text',right:28,bottom:18,silent:true,style:{text:'X · 到访至签约转化率（%）',fill:token('color-text'),fontFamily:token('font-sans'),fontSize:fontSize('xs'),fontWeight:600}}],
  xAxis:{...axis,axisLabel:{...label,hideOverlap:true,formatter:(value:number)=>`${fmt(xEdges[Math.round(value)]??0,1)}%`}},
  yAxis:{...axis,position:'left',name:yMetric==='feeRate'?'Y · 营销费率（%）':yMetric==='contractCost'?'Y · 单套签约成本（元/套）':'Y · 日均接待人数（人/日）',nameGap:18,nameTextStyle:{...name,align:'left',padding:[0,0,0,-54]},axisLabel:{...label,formatter:(value:number)=>fmt(yEdges[Math.round(value)]??0,2)+(yMetric==='feeRate'?'%':yMetric==='contractCost'?'':'')}}};
}
export function matrixBackground(yMetric:MatrixYMetric='dailyPeople'):ScatterSeriesOption{
 const fills=['color-matrix-risk-bg','color-matrix-neutral-bg','color-matrix-good-bg'];
 const labels=['color-matrix-risk','color-matrix-neutral','color-matrix-good'];
 const areas=Array.from({length:9},(_,index)=>{
  const col=index%3,row=Math.floor(index/3);
  return [{name:matrixRegionName(yMetric,row,col),coord:[col,row],itemStyle:{color:token(fills[col]),borderWidth:0},label:{position:'insideTopLeft' as const,color:token(labels[col]),fontSize:fontSize('xs'),padding:[8,5]}},{coord:[col+1,row+1]}] as const;
 });
 return {id:'matrix-background',type:'scatter',silent:true,animation:false,z:0,data:[],emphasis:{disabled:true},blur:{itemStyle:{opacity:1},label:{opacity:1}},
  markArea:{silent:true,animation:false,z:0,label:{show:true},data:areas as NonNullable<ScatterSeriesOption['markArea']>['data']},
  markLine:{silent:true,animation:false,z:1,symbol:'none',label:{show:false},lineStyle:{color:token('color-matrix-grid'),type:'dashed',width:1},data:[{xAxis:1},{xAxis:2},{yAxis:1},{yAxis:2}]}};
}

export function matrixBaseOption(snapshot?:{xEdges:number[];yEdges:number[];yMetric?:MatrixYMetric}):EChartsOption{
 return {...chartBase(),...matrixAxes(snapshot?.xEdges||[0,1,2,3],snapshot?.yEdges||[0,1,2,3],snapshot?.yMetric),series:[matrixBackground(snapshot?.yMetric)]};
}
