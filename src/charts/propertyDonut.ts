import { format,type EChartsOption } from 'echarts';
import { fitMetricFont } from '../utils/fitMetricFont';
import { token ,fontSize} from '../utils/theme';
import { fmt } from '../utils/metrics';
import { chartBase } from './common';
import { propertyCenter } from './propertyCenter';
import { donutTooltipOption,type DonutColor } from './donutTooltip';
export const propertyDonutColors:DonutColor[]=['accent','amber','channel-3','red','channel-6','channel-4'];
export function propertyDonutOption(items:{name:string;value:number}[],selected:string,dimensions:()=>{width:number;height:number},metricLabel='签约套数'):EChartsOption {
 const labelFontSize=fontSize('property-label'),fontFamily=token('font-sans');
 const radius=Math.max(36,Math.min(57,(dimensions().width-190)/2));
 const total=items.reduce((sum,item)=>sum+item.value,0),colors=propertyDonutColors;
 const totalText=fmt(total),sizes=['property-total','lg','base','sm','xs'].map(fontSize);
 const totalFontSize=fitMetricFont(totalText,radius*.71*1.6,sizes,(text,size)=>format.getTextRect(text,`600 ${size}px ${fontFamily}`).width);
 return {...chartBase(),xAxis:{show:false},yAxis:{show:false},grid:{show:false},tooltip:donutTooltipOption(metricLabel,'套',colors,'业态占比'),graphic:propertyCenter(totalText,totalFontSize,labelFontSize,fontFamily),series:[{type:'pie',radius:[radius*.71,radius],center:['50%','50%'],avoidLabelOverlap:true,emphasis:{label:{fontSize:labelFontSize,fontFamily}},label:{show:true,position:'outside',alignTo:'none',distanceToLabelLine:4,fontFamily,fontSize:labelFontSize,lineHeight:labelFontSize*1.5,color:token('color-muted'),formatter:'{b}\n{c} 套\n{d}%'},labelLine:{length:12,length2:10},labelLayout:(params)=>{const {width,height}=dimensions(),slots=[{right:true,y:.5},{right:true,y:203/246},{right:false,y:203/246},{right:false,y:.5},{right:false,y:43/246},{right:true,y:43/246}],slot=slots[(params.dataIndex||0)%6],x=width/2+(slot.right?1:-1)*(Math.max(36,Math.min(57,(width-190)/2))+24),y=height*slot.y;return {x,y,align:slot.right?'left':'right',verticalAlign:'middle',labelLinePoints:[(params.labelLinePoints||[[0,0],[0,0]])[0],(params.labelLinePoints||[[0,0],[0,0]])[1],[x+(slot.right?-5:5),y]],hideOverlap:false};},data:items.map((item,index)=>({...item,itemStyle:{color:token(`color-${colors[index%colors.length]}`),opacity:selected&&selected!==item.name? .4:1,borderColor:token('color-surface'),borderWidth:2}}))}]};
}
