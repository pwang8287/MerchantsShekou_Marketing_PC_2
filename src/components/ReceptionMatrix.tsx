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
import { yMetricLabels, type MatrixYMetric } from '../utils/matrixYAxis';
interface ReceptionMatrixProps {yMetric?:MatrixYMetric;rows:MarketingPerformanceMetric[];filter:DashboardFilter;dimension:'project'|'advisor';size:BubbleSize;cities:string[];project:string;visibleProjects?:string[];onProjectSelect?:(value:string)=>void;}
export function ReceptionMatrix({rows,filter,dimension,size,yMetric='dailyPeople',cities,project,visibleProjects,onProjectSelect}:ReceptionMatrixProps){
 const state=useMatrixPlayback(rows,filter,dimension,dimension==='advisor'?project:'',dimension==='project'&&onProjectSelect?project:undefined,visibleProjects,yMetric),{ready,instance}=useChartCrosshair();
 const baseOption=useMemo(()=>matrixBaseOption(state.snapshot),[state.snapshot]);
 const option=useMemo(()=>matrixOption(state,size,cities,dimension),[state.points,state.snapshot,state.selected,state.history,state.playing,state.frame,state.playbackEnabled,size,cities,dimension]);
 function click(name:string){const point=state.points.find(item=>item.name===name);if(!point)return;instance.current?.dispatchAction({type:'downplay'});instance.current?.dispatchAction({type:'hideTip'});state.select(name);if(dimension==='project')onProjectSelect?.(state.selected===name?'':point.group);}
 const subject=dimension==='advisor'?'顾问接待效率':yMetric==='feeRate'?'项目营销费率':yMetric==='contractCost'?'项目单套签约成本':'项目接待效率';
 const hint=state.playbackEnabled?'点击气泡查看历史轨迹。':'展示所选年度汇总。';
 const subtitle=`横轴为到访至签约转化率，纵轴为${yMetricLabels[yMetric]}；${hint}`;
 return <Panel title={`${subject}与转化九宫格分析`} subtitle={subtitle}><DataState empty={!state.points.length}><BaseChart className="matrix-chart" baseOption={baseOption} option={option} onReady={ready} onClick={event=>event.name&&click(event.name)}/></DataState>{state.playbackEnabled&&<MatrixPlayback state={state}/>}</Panel>;
}
