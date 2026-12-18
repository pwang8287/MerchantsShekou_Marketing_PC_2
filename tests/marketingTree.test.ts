import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TableQuery } from '../src/api/table';
import { queryMockTable } from '../src/mocks/tableService';
import { budgetRate, nonTransactionShare } from '../src/mocks/expenseOverview';
import { marketingPathRows } from '../src/utils/marketingRows';
import { conversionFields } from '../src/charts/conversionComparison';
import { expenseFields } from '../src/charts/expenseComparison';

const query:TableQuery = {
  kind:'project', hierarchy:true, page:1, pageSize:20, sortField:'fee', sortOrder:'descend',
  filter:{organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],
    channel:'',customer:'',basis:'签约口径',periodType:'month',periodAnchor:'2026-11'},
  stage:'全部',search:'',
};

test('营销明细按城市群分页，每级按销售费用排序，路径稳定且汇总可对账',()=>{
  const {items,total}=queryMockTable(query);
  assert.equal(total,7);
  assert.equal(queryMockTable({...query,page:2,pageSize:1}).items[0].id,items[1].id);
  const paths=marketingPathRows(items);
  assert.equal(paths.filter(item=>item.path.length===3).length,30);
  assert.equal(new Set(paths.map(item=>item.row.id)).size,paths.length);
  for(const {row,path} of paths){
    assert.equal(row.level,['group','organization','project'][path.length-1]);
    if(!row.children)continue;
    const projects=marketingPathRows(row.children).map(item=>item.row).filter(item=>item.level==='project');
    const sum=(key:'fee'|'nonTransaction'|'target')=>projects.reduce((n,p)=>n+(p[key]??0),0);
    const budget=sum('target')*budgetRate/100;
    assert.ok(Math.abs(row.fee-sum('fee'))<1e-7);
    assert.ok(Math.abs(row.nonTransaction!-sum('nonTransaction'))<1e-7);
    assert.ok(Math.abs(row.feeUsage!-sum('fee')/budget*100)<1e-7);
    assert.ok(Math.abs(row.nonTransactionUsage!-sum('nonTransaction')/(budget*nonTransactionShare/100)*100)<1e-7);
    assert.ok(row.children.every((item,i,all)=>!i||item.fee<=all[i-1].fee));
  }
});

test('只保留匹配项目的完整上级路径，筛选后重算汇总',()=>{
  const {items}=queryMockTable({...query,search:'苏河玺'});
  const paths=marketingPathRows(items);
  assert.deepEqual(paths.map(item=>item.row.name),['东部城市群','上海公司','上海·招商苏河玺']);
  assert.equal(paths[0].row.fee,paths[2].row.fee);
  assert.equal(queryMockTable({...query,search:'不存在'}).total,0);
});

test('营销费率仅在费用标签展示和排序',()=>{
  assert.deepEqual(conversionFields.map(item=>item.value),['visitPeople','subscriptionUnits','contracts','visitSub','subContract']);
  assert.equal(expenseFields.filter(item=>item.value==='feeRate').length,1);
});
