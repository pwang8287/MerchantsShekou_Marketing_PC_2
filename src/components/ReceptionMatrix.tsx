import { useMemo } from 'react';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import type { BubbleSize } from '../hooks/useMatrixFilters';
import { useMatrixPlayback } from '../hooks/useMatrixPlayback';
import { useChartCrosshair } from '../hooks/useChartCrosshair';
import { matrixOption } from '../charts/matrixOption';
import { matrixBaseOption } from '../charts/matrixAppearance';
import { Panel } from './Panel';
import { BaseChart } from './BaseChart';
import { MatrixPlayback } from './MatrixPlayback';
import { DataState } from './DataState';
interface ReceptionMatrixProps {rows:MarketingPerformanceMetric[];filter:DashboardFilter;dimension:'project'|'advisor';size:BubbleSize;cities:string[];project:string;visibleProjects?:string[];onProjectSelect?:(value:string)=>void;}
export function ReceptionMatrix({rows,filter,dimension,size,cities,project,visibleProjects,onProjectSelect}:ReceptionMatrixProps){
 const state=useMatrixPlayback(rows,filter,dimension,dimension==='advisor'?project:'',dimension==='project'&&onProjectSelect?project:undefined,visibleProjects),{ready,instance}=useChartCrosshair();
 const baseOption=useMemo(()=>matrixBaseOption(state.snapshot),[state.snapshot]);
 const option=useMemo(()=>matrixOption(state,size,cities,dimension),[state.points,state.snapshot,state.selected,state.history,state.playing,state.frame,state.playbackEnabled,size,cities,dimension]);
 function click(name:string){const point=state.points.find(item=>item.name===name);if(!point)return;instance.current?.dispatchAction({type:'downplay'});instance.current?.dispatchAction({type:'hideTip'});state.select(name);if(dimension==='project')onProjectSelect?.(state.selected===name?'':point.group);}
 return <Panel title={`${dimension==='project'?'项目':'顾问'}接待效率与转化九宫格分析`} subtitle={state.playbackEnabled?'横轴为到访至签约转化率，纵轴为日均接待人数；点击气泡查看历史轨迹。':'横轴为到访至签约转化率，纵轴为日均接待人数；展示所选年度汇总。'}><DataState empty={!state.points.length}><BaseChart className="matrix-chart" baseOption={baseOption} option={option} onReady={ready} onClick={event=>event.name&&click(event.name)}/></DataState>{state.playbackEnabled&&<MatrixPlayback state={state}/>}</Panel>;
}
