import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attributionTooltip } from '../src/charts/attributionTooltip';
import { conversionAttribution } from '../src/utils/conversionAttribution';
import { expenseAttribution } from '../src/utils/expenseAttribution';
import { records } from '../src/mocks/data';
import type { DashboardFilter } from '../src/types';

const filter:DashboardFilter={organization:'',region:'',city:'',project:'',channel:'',customer:'',
  basis:'签约口径',period:['2026-01','2026-01'],periodType:'month'};

test('跨年环比和月度同比按实际周期标示到访人数和签约套数',()=>{
  for(const [mode,prior] of [['mom','2025年12月'],['yoy','2025年01月']] as const){
    for(const [metric,unit] of [['visitPeople','人'],['subscriptionUnits','套'],['contracts','套']] as const){
      const result=conversionAttribution(records,filter,metric,'channel',mode);
      const tip=attributionTooltip(result.items[0],result,mode,unit);
      assert.ok(tip.includes('2026年01月')&&tip.includes(prior));
      assert.equal(tip.split(' '+unit).length,4);
      assert.doesNotMatch(tip,/当期值|上期值|去年同期值|万元|\.00/);
    }
  }
});

test('年度费用和转化归因均使用年份，季度和自定义周期保持一致',()=>{
  for(const [periodType,current,previous] of [
    ['year','2026年','2025年'],['quarter','2026年Q1','2025年Q1'],
    ['custom','2026年01月01日 - 2026年01月31日','2025年01月01日 - 2025年01月31日'],
  ] as const){
    const scope={...filter,periodType};
    const expense=expenseAttribution(records,scope,'yoy')!;
    const conversion=conversionAttribution(records,scope,'contracts','project','yoy');
    for(const result of [expense,conversion]){
      assert.equal(result.currentLabel,current);
      assert.equal(result.previousLabel,previous);
    }
  }
});
