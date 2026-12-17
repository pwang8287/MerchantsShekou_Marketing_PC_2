import { useEffect,useMemo,useRef } from 'react';
import type { ECharts,EChartsOption } from 'echarts';
import { BaseChart } from './BaseChart';
import { palette,token ,fontSize} from '../utils/theme';
import { fmt } from '../utils/metrics';
import { chartBase } from '../charts/common';
import { donutTooltipOption,channelTooltipColors } from '../charts/donutTooltip';
interface ChannelDonutProps {items:{name:string;value:number}[];label:string;unit:string;selected?:string;active?:string;onHover?:(name:string)=>void;onLeave?:()=>void;onSelect?:(name:string)=>void;digits?:number;shareLabel?:string;}
export function ChannelDonut({items,label,unit,selected,active='',onHover,onLeave,onSelect,digits=0,shareLabel='渠道占比'}:ChannelDonutProps){
 const chart=useRef<ECharts|null>(null);
 const option=useMemo<EChartsOption>(()=>{const total=items.reduce((s,i)=>s+i.value,0),colors=palette();return {...chartBase(),xAxis:{show:false},yAxis:{show:false},grid:{show:false},tooltip:donutTooltipOption(label,unit,channelTooltipColors,shareLabel,digits),graphic:[{type:'text',left:'center',top:'36%',style:{text:label,fill:token('color-secondary'),fontSize:fontSize('xs'),fontWeight:500}},{type:'text',left:'center',top:'45%',style:{text:fmt(total,digits),fill:token('color-text'),fontSize:fontSize(digits ? 'base':'metric'),fontWeight:600}},{type:'text',left:'center',top:'57%',style:{text:unit,fill:token('color-secondary'),fontSize:fontSize('xs')}}],series:[{type:'pie',cursor:onSelect?'pointer':'default',stillShowZeroSum:false,radius:['50%','71%'],center:['50%','50%'],label:{show:false},emphasis:{scale:true,scaleSize:4},data:items.map((item,index)=>({...item,itemStyle:{color:colors[index%colors.length],opacity:active ? (active===item.name?1:.22) : selected && selected!==item.name ? .42 : 1,borderWidth:2,borderColor:token('color-surface')}}))}]};},[items,label,unit,active,selected,digits,shareLabel,onSelect]);
 useEffect(()=>{const index=items.findIndex(item=>item.name===active);if(index<0){chart.current?.dispatchAction({type:'hideTip'});return;}const timer=requestAnimationFrame(()=>chart.current?.dispatchAction({type:'showTip',seriesIndex:0,dataIndex:index}));return ()=>cancelAnimationFrame(timer);},[active,items,option]);
 return <BaseChart option={option} onReady={value=>{chart.current=value;}} onHover={event=>onHover?.(event.name||'')} onLeave={onLeave} onClick={event=>event.name && onSelect?.(event.name)}/>;
}
