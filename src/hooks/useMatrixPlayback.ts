import { useState,useEffect,useMemo } from 'react';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { buildMatrixFrames } from '../utils/matrixFrames';
import { matrixReplayPoints } from '../utils/matrixReplay';
import type { MatrixYMetric } from '../utils/matrixYAxis';
export function useMatrixPlayback(rows:MarketingPerformanceMetric[],filter:DashboardFilter,dimension:'project'|'advisor',visibleProject='',controlledSelection?:string,visibleProjects?:readonly string[],yMetric:MatrixYMetric='dailyPeople'){
 const [count,setCount]=useState(6),[localSelected,setSelected]=useState(''),[frame,setFrame]=useState(5),[playing,setPlaying]=useState(false);
 const playbackEnabled=filter.periodType!=='year';
 const frames=useMemo(()=>buildMatrixFrames(rows,filter,dimension,count,yMetric),[rows,filter,dimension,count,yMetric]);
 useEffect(()=>{setPlaying(false);setFrame(count-1);setSelected('');},[rows,filter,count,visibleProject]);
 useEffect(()=>{setPlaying(false);setFrame(count-1);},[controlledSelection,count,yMetric]);
 useEffect(()=>{if(!playbackEnabled||!playing)return;const timer=setTimeout(()=>{if(frame>=count-1){setPlaying(false);return;}setFrame(value=>value+1);if(frame+1>=count-1)setPlaying(false);},1100);return ()=>clearTimeout(timer);},[playing,frame,count,playbackEnabled]);
 const snapshot=frames[frames.length-1]?.result;
 const visible=useMemo(()=>visibleProjects?new Set(visibleProjects):null,[visibleProjects]);
 const isVisible=(point:{group:string})=>(!visible||visible.has(point.group))&&(!visibleProject||point.group===visibleProject);
 const requested=controlledSelection??localSelected,selected=snapshot?.points.some(point=>point.name===requested&&isVisible(point))?requested:'';
 useEffect(()=>{if(!selected)setPlaying(false);},[selected]);
 const history=frames.map(item=>({month:item.month,point:item.result.points.find(point=>point.name===selected)}));
 const allPoints=playbackEnabled?matrixReplayPoints(snapshot?.points||[],frames[frame]?.result.points||[],selected):snapshot?.points||[];
 const points=allPoints.filter(isVisible);
 function select(name:string){setPlaying(false);setFrame(count-1);if(controlledSelection===undefined)setSelected(value=>value===name?'':name);}
 function play(){if(!playbackEnabled||!selected)return;if(playing){setPlaying(false);return;}setFrame(0);setPlaying(true);}
 function seek(value:number){if(!playbackEnabled)return;setPlaying(false);setFrame(value);}
 return {count:playbackEnabled?count:1,setCount,selected,frame:playbackEnabled?frame:0,playing:playbackEnabled&&playing,playbackEnabled,snapshot,allPoints,points,history,select,play,seek};
}
export type MatrixPlaybackState=ReturnType<typeof useMatrixPlayback>;
