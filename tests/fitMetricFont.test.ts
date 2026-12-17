import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitMetricFont } from '../src/utils/fitMetricFont';
const sizes=[20,18,16,14,12];
const measure=(text:string,size:number)=>text.length*size/2;
test('环内合计按完整千分位文本宽度选择字号，长数值落到更小档位',()=>{
 assert.equal(fitMetricFont('1,411',64,sizes,measure),20);
 assert.equal(fitMetricFont('16,356',50,sizes,measure),16);
 assert.equal(fitMetricFont('1,234,567',64,sizes,measure),14);
 for(const text of ['0','1,411','16,356','1,234,567']){
  const result=fitMetricFont(text,64,sizes,measure);
  assert.ok(sizes.includes(result));assert.ok(measure(text,result)<=64);
 }
});
test('字号不低于12档，选择过程不改变传入档位',()=>{
 const input=[12,20,10,18,16,14],copy=[...input];
 assert.equal(fitMetricFont('16,356',36,input,measure),12);assert.deepEqual(input,copy);
});
