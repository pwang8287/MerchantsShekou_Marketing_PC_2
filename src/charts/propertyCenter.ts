import type { GraphicComponentOption } from 'echarts';
import { token } from '../utils/theme';
export function propertyCenter(text:string,valueSize:number,labelSize:number,fontFamily:string):GraphicComponentOption{
 const valueHeight=valueSize*1.3,labelHeight=labelSize*1.5,gap=Number.parseFloat(token('space-1'));
 return {elements:[{type:'group',left:'center',top:'middle',silent:true,children:[
  {type:'text',style:{text,fontFamily,fontSize:valueSize,fontWeight:600,fill:token('color-text'),align:'center',verticalAlign:'top',lineHeight:valueHeight,x:0,y:0}},
  {type:'text',style:{text:'全部业态 · 套',fontFamily,fontSize:labelSize,fill:token('color-secondary'),align:'center',verticalAlign:'top',lineHeight:labelHeight,x:0,y:valueHeight+gap}},
 ]}]};
}
