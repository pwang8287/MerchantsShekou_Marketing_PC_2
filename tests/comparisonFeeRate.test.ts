import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparisonCategories,conversionValue } from '../src/charts/conversionComparison';
import { records } from '../src/mocks/data';

test('营销费率按合计计算，零签约缺省且排序置后',()=>{
  const rows=[{project:'甲',fee:1,amount:100},{project:'乙',fee:9,amount:300},
    {project:'丙',fee:2,amount:0},{project:'丁',fee:0,amount:100}].map(item=>({...records[0],...item}));
  const categories=comparisonCategories(rows,'project','feeRate');
  assert.deepEqual(categories.map(c=>c.name),['乙','甲','均值','丁','丙']);
  assert.deepEqual(categories.map(c=>conversionValue(c.summary,'feeRate')),[3,1,2.4,0,null]);
});
