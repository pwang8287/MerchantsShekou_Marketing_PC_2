import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeChartTooltip } from '../src/utils/chartTooltip';
test('提示框在可见底边空间不足时向上显示',()=>{
 assert.deepEqual(placeChartTooltip([100,180],[120,80],{left:0,top:0,right:400,bottom:200}),[112,88]);
});
test('部分滚出页面的图表仍将提示框约束在可见区域',()=>{
 const [x,y]=placeChartTooltip([390,90],[120,80],{left:20,top:60,right:400,bottom:200});
 assert.ok(x>=20&&x+120<=400);assert.ok(y>=60&&y+80<=200);
});
test('空间充足时跟随指针，内容超大时不会放置到负坐标',()=>{
 assert.deepEqual(placeChartTooltip([20,20],[100,80],{left:0,top:0,right:400,bottom:280}),[32,32]);
 assert.deepEqual(placeChartTooltip([20,20],[500,400],{left:0,top:0,right:400,bottom:280}),[0,0]);
});
