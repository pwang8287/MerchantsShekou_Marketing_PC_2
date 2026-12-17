import type { EChartsOption } from 'echarts';
import type { ChannelComparisonData } from '../utils/channelComparison';
import { chartBase } from './common';
import { formatChartValue } from '../utils/chartValue';
import { fontSize,token } from '../utils/theme';
export function channelRankingOption(data:ChannelComparisonData,unit:string):EChartsOption{
 const base=chartBase();
 return {...base,legend:{bottom:0,textStyle:{fontSize:fontSize('xs'),color:token('color-muted')}},grid:{left:48,right:20,top:36,bottom:72,containLabel:true},xAxis:{...base.xAxis as object,data:data.items.map(item=>item.name),axisLabel:{rotate:20,hideOverlap:true}},yAxis:{...base.yAxis as object,name:`单位：${unit}`,minInterval:1,nameTextStyle:{align:'left',fontSize:fontSize('xs'),color:token('color-secondary')}},series:data.series.map(series=>({name:series.name,type:'bar',barMaxWidth:20,itemStyle:{color:token(series.colorToken)},tooltip:{valueFormatter:(value,index)=>{const formatted=formatChartValue(value,data.items[index]?.average);return formatted==='-'?formatted:`${formatted} ${unit}`;}},data:series.values.map((value,index)=>({value,itemStyle:{color:token(data.items[index]?.average?'color-average':series.colorToken),borderRadius:[4,4,0,0]}}))}))};
}
