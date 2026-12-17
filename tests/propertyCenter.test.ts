import { test } from 'node:test';
import assert from 'node:assert/strict';
import { init } from 'echarts';
import { propertyCenter } from '../src/charts/propertyCenter';
test('合计及说明共用环心锚点，在不同宽度和数值长度下仍水平居中',()=>{
 const documentDescriptor=Object.getOwnPropertyDescriptor(globalThis,'document');
 const styleDescriptor=Object.getOwnPropertyDescriptor(globalThis,'getComputedStyle');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{},createElement:()=>null}});
 Object.defineProperty(globalThis,'getComputedStyle',{configurable:true,value:()=>({getPropertyValue:(name:string)=>name==='--space-1'?'4px':'currentColor'})});
 try{
  for(const width of [280,400,650])for(const text of ['1,411','16,356']){
   const chart=init(null,undefined,{renderer:'svg',ssr:true,width,height:246});
   try{
    chart.setOption({graphic:propertyCenter(text,20,12,'sans-serif')});
    const spans=chart.getZr().storage.getDisplayList().filter(element=>element.type==='tspan');
    assert.equal(spans.length,2);
    const rectangles=spans.map(element=>{const rect=element.getBoundingRect().clone();if(element.transform)rect.applyTransform(element.transform);return rect;});
    for(const rect of rectangles)assert.ok(Math.abs(rect.x+rect.width/2-width/2)<1);
    const top=Math.min(...rectangles.map(rect=>rect.y)),bottom=Math.max(...rectangles.map(rect=>rect.y+rect.height));
    assert.ok(Math.abs((top+bottom)/2-123)<3);
   }finally{chart.dispose();}
  }
 }finally{
  if(documentDescriptor)Object.defineProperty(globalThis,'document',documentDescriptor);else Reflect.deleteProperty(globalThis,'document');
  if(styleDescriptor)Object.defineProperty(globalThis,'getComputedStyle',styleDescriptor);else Reflect.deleteProperty(globalThis,'getComputedStyle');
 }
});
