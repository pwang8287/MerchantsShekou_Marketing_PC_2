import type { EChartsOption } from 'echarts';
import { barOption,type BarDatum } from './common';
import { fontSize,token } from '../utils/theme';
export function propertyBarOption(items:BarDatum[],selected='',areaChart=false):EChartsOption{
 const base=barOption(items,'单位：套',selected);
 return {...base,grid:{left:12,right:16,top:28,bottom:8,containLabel:true},
  xAxis:{...base.xAxis as object,axisLabel:{color:token('color-secondary'),fontSize:fontSize('xs'),rotate:areaChart?0:25,interval:0,width:68,overflow:'break',hideOverlap:true}},
  yAxis:{...base.yAxis as object,minInterval:1,nameTextStyle:{align:'left',color:token('color-secondary'),fontSize:fontSize('xs')}}};
}
