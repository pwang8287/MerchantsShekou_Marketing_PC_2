import type { EChartsOption } from 'echarts';
import type { GridPoint } from '../types/nineGrid';
import type { MatrixPlaybackState } from '../hooks/useMatrixPlayback';
import type { BubbleSize } from '../hooks/useMatrixFilters';
import { token,bubblePalette,fontSize} from '../utils/theme';
import { matrixTooltip } from './matrixTooltip';
import { chartBase } from './common';
import { matrixTemporalLabel } from '../utils/matrixTemporalLabel';
function pointSize(point:GridPoint,size:BubbleSize){
 const value=size==='cycle'?point.dealCycle:point.current[size];
 return value!=null && Number.isFinite(value)?Math.max(0,value):0;
}
export function matrixOption(state:MatrixPlaybackState,size:BubbleSize,cities:string[],dimension:'project'|'advisor'):EChartsOption{
 const colors=bubblePalette(),base=chartBase(),historyPointSize=Number.parseFloat(token('matrix-trajectory-point-size'));
 const max=Math.max(1,...(state.allPoints||state.points).map(point=>pointSize(point,size)));
 const colorFor=(point:GridPoint)=>colors[Math.max(0,cities.indexOf(point.records[0]?.city))%colors.length];
 const coords=(point:GridPoint)=>[point.plotX,point.plotY];
 const selected=state.points.find(point=>point.name===state.selected),trajectoryColor=selected?colorFor(selected):token('color-primary');
 const trajectory=(state.playbackEnabled?state.history:[]).slice(0,state.frame+1).map((item,index)=>({value:item.point?coords(item.point):[null,null],label:{show:!!item.point&&index<state.frame,formatter:matrixTemporalLabel(index,state.count),position:index%2?'bottom' as const:'top' as const,distance:7,color:trajectoryColor,fontSize:fontSize('xs')}}));
 const scatter={id:'current-bubbles',type:'scatter' as const,z:5,symbol:'circle',symbolSize:(_:unknown,params:{data:unknown})=>{const item=params.data as {point:GridPoint};if(item.point.name===state.selected&&state.playing)return 10;return 16+Math.sqrt(pointSize(item.point,size)/max)*44;},emphasis:{focus:'self' as const,blurScope:'series' as const,scale:false},blur:{itemStyle:{opacity:.28}},data:state.points.map(point=>({name:point.name,value:coords(point),point,label:{show:state.playbackEnabled&&point.name===state.selected&&state.frame<state.count-1,formatter:matrixTemporalLabel(state.frame,state.count),position:'top' as const,distance:7,color:colorFor(point),fontSize:fontSize('xs')},itemStyle:{color:colorFor(point),opacity:state.selected&&point.name!==state.selected? .3:.84,borderColor:token('color-surface'),borderWidth:1.5}}))};
 return {animationDurationUpdate:400,tooltip:{...base.tooltip as object,trigger:'item',show:!state.playing,padding:12,formatter:(raw:unknown)=>{
  const point=(raw as {data?:{point?:GridPoint}}).data?.point;if(!point)return '';
  const frame=point.name===state.selected?state.frame:state.history.length-1;
  return matrixTooltip(point,state.history[frame]?.month||'',size,dimension,state.snapshot?.yMetric);
 }},series:[{id:'matrix-trajectory',type:'line',symbol:'circle',z:2,silent:true,connectNulls:false,symbolSize:(_value:unknown,params:{dataIndex:number})=>params.dataIndex===trajectory.length-1?0:historyPointSize,lineStyle:{type:'dashed',width:2,color:trajectoryColor},itemStyle:{color:trajectoryColor,borderColor:token('color-surface'),borderWidth:1.5},data:state.playbackEnabled&&state.selected?trajectory:[]},scatter]};
}
