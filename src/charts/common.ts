import type { EChartsOption } from 'echarts';
import type { BarDatum } from '../utils/chartAverage';
import { token ,fontSize} from '../utils/theme';
import { formatChartValue } from '../utils/chartValue';
import { fmt } from '../utils/metrics';
import { positionChartTooltip } from '../utils/chartTooltip';
export function chartBase():EChartsOption {return {
 textStyle:{fontFamily:token('font-sans'),fontSize:fontSize('xs'),color:token('color-muted')},
 tooltip:{trigger:'axis',confine:true,appendToBody:false,position:positionChartTooltip,transitionDuration:0,backgroundColor:token('color-surface'),borderColor:token('color-border'),textStyle:{color:token('color-text'),fontSize:fontSize('xs'),fontFamily:token('font-sans')},extraCssText:'border-radius:8px;box-shadow:var(--shadow-float);'},
 grid:{left:48,right:24,top:32,bottom:54,containLabel:true},
 xAxis:{type:'category',axisLine:{lineStyle:{color:token('color-border')}},axisTick:{show:false},axisLabel:{hideOverlap:true,color:token('color-secondary')}},
 yAxis:{type:'value',splitNumber:4,axisLabel:{color:token('color-secondary')},splitLine:{lineStyle:{type:'dashed',color:token('color-grid')}}}
};}
export type { BarDatum } from '../utils/chartAverage';
export { withAverage } from '../utils/chartAverage';
export function barOption(items:BarDatum[],unit='',selected='',extra?:EChartsOption):EChartsOption { const base=chartBase();return {...base,
 xAxis:{...base.xAxis as object,data:items.map(d=>d.name),axisLabel:{color:token('color-secondary'),rotate:items.length>5?25:0,hideOverlap:true}},
 yAxis:{...base.yAxis as object,name:unit},
 series:[{type:'bar',tooltip:{valueFormatter:(value,index)=>formatChartValue(value,items[index]?.average)},barMaxWidth:24,data:items.map(item=>({name:item.name,value:item.value,itemStyle:{color:item.average?token('color-average'):token('color-primary'),opacity:!selected||selected===item.name?1:.55,borderColor:item.average?token('color-history'):undefined,borderType:'dashed',borderWidth:item.average?1:0,borderRadius:[4,4,0,0]},label:{show:true,position:'top',color:item.average?token('color-history'):token('color-muted'),formatter:()=>fmt(item.value,item.average?2:0)}}))}],...extra};}
