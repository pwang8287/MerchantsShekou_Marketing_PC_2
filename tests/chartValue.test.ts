import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatChartValue } from '../src/utils/chartValue';
test('均值统一两位小数并保留千分位、零与末尾零',()=>{
 assert.equal(formatChartValue(1411/3,true),'470.33');
 assert.equal(formatChartValue(100,true),'100.00');
 assert.equal(formatChartValue(0,true),'0.00');
 assert.equal(formatChartValue(12500.126,true),'12,500.13');
 assert.equal(formatChartValue(638),'638');
 assert.equal(formatChartValue(20.555,true),'20.56');
});
test('无效均值显示缺省，不改变传入计算精度',()=>{
 const value=1411/3;
 assert.equal(formatChartValue(null,true),'-');assert.equal(formatChartValue(NaN,true),'-');
 formatChartValue(value,true);assert.equal(value,1411/3);
});
