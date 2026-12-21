import {test} from 'node:test';
import assert from 'node:assert/strict';
import {records} from '../src/mocks/data';
import {expenseStructure,expenseScope} from '../src/utils/expenseStructure';
import {expenseAttribution,expenseDimensions} from '../src/utils/expenseAttribution';
import {attributionTooltip} from '../src/charts/attributionTooltip';
import {filterRows,summarize} from '../src/utils/metrics';
import {selectOrganization} from '../src/utils/globalFilters';
import type {DashboardFilter} from '../src/types';

const filter:DashboardFilter={organization:'',region:'',city:'',project:'',channel:'',customer:'',
  basis:'签约口径',period:['2026-11','2026-11'],periodType:'month',metricDateRange:['2026-11-01','2026-11-20']};

test('费用科目和各组织层级的合计、占比与选中后的归因当期值一致',()=>{
  for(const name of ['招商蛇口','东部城市群','上海公司']){
    const base=selectOrganization(filter,name);
    const rows=filterRows(records,base);
    for(const {value} of expenseDimensions(base)){
      const items=expenseStructure(rows,value);
      assert.ok(items.length);
      assert.equal(items.reduce((sum,item)=>sum+Math.round(item.value*100),0),Math.round(summarize(rows).fee*100));
      assert.ok(Math.abs(items.reduce((sum,item)=>sum+(item.percent??0),0)-100)<0.00001);
      for(const item of items){
        const scope=expenseScope(base,value,item.name);
        const subject=value==='subject'?item.name:'';
        assert.equal(expenseAttribution(records,scope,'mom',subject)?.current,item.value);
      }
      assert.equal(expenseScope(base,value,''),base);
    }
  }
});

test('无费用时区分空列表和实际零金额',()=>{
  assert.deepEqual(expenseStructure([],'group'),[]);
  const rows=expenseStructure([{...records[0],fee:0}],'project');
  assert.equal(rows[0].value,0);
  assert.equal(rows[0].percent,null);
});

test('费用瀑布图提示区分同比、环比及增减，格式化金额并转义名称',()=>{
  const item={name:'A<B',current:1234,previous:1200,delta:34};
  const up=attributionTooltip(item,{currentLabel:'2026年01月',previousLabel:'2025年01月'},'yoy','万元');
  for(const text of ['A&lt;B','2026年01月','1,234.00 万元','2025年01月','1,200.00 万元','同比变化','increase','+34.00 万元'])assert.ok(up.includes(text));
  const down=attributionTooltip({...item,current:0,delta:-1200},{currentLabel:'2026年01月',previousLabel:'2025年12月'},'mom','万元');
  for(const text of ['2025年12月','环比变化','decrease','-1,200.00 万元','0.00 万元'])assert.ok(down.includes(text));
});
