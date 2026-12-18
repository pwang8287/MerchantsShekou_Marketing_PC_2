import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TableQuery } from '../src/api/table';
import { records, projects } from '../src/mocks/data';
import tree from '../src/mocks/organizationTree.json';
import { queryMockTable } from '../src/mocks/tableService';
import { marketingPathRows } from '../src/utils/marketingRows';
import { attributionDimensions, marketingScope, scopeName } from '../src/utils/marketingAttribution';
import { conversionAttribution } from '../src/utils/conversionAttribution';
import { expenseAttribution } from '../src/utils/expenseAttribution';
import { selectOrganization } from '../src/utils/globalFilters';
import { filterRows,summarize } from '../src/utils/metrics';

const query:TableQuery={
  kind:'project',hierarchy:true,stage:'全部',page:1,pageSize:20,search:'',sortField:'amount',sortOrder:'descend',
  filter:{organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],periodType:'month',
    periodAnchor:'2026-11',channel:'',customer:'',basis:'签约口径'},
};
const {items}=queryMockTable(query);
const filter=query.filter;
const dimensions=(scope:typeof filter)=>attributionDimensions(scope).map(item=>item.label);

test('明细与组织树的7个一级组织、29个下属组织逐个匹配，所有项目数据有效',()=>{
  assert.equal(items.length,7);
  assert.equal(new Set(projects.map(p=>p.organization)).size,29);
  for(const group of tree.children){
    const cities=items.find(row=>row.name===group.name)?.children ?? [];
    assert.deepEqual(cities.map(row=>row.name).sort(),[...group.children].sort());
    assert.ok(cities.every(city=>city.children?.length));
  }
  assert.ok(records.every(row=>Number.isFinite(row.amount)&&Number.isFinite(row.fee)));
});

test('无选择展示全蛇口，归因范围服从顶部筛选',()=>{
  assert.equal(scopeName(marketingScope(filter)),tree.name);
  assert.deepEqual(dimensions(filter),['渠道','城市群','城市','项目']);
  assert.deepEqual(dimensions(selectOrganization(filter,'东部城市群')),['渠道','城市','项目']);
  const city=selectOrganization(filter,'上海公司');
  assert.deepEqual(dimensions(city),['渠道','项目']);
  const east=items.find(row=>row.name==='东部城市群');
  assert.deepEqual(filterRows(records,marketingScope(city,east)),filterRows(records,city));
  const total=summarize(filterRows(records,filter));
  for(const {value} of attributionDimensions(filter)){
    const result=conversionAttribution(records,filter,'contracts',value);
    assert.equal(result.items.reduce((sum,item)=>sum+item.current,0),total.contracts);
  }
});

test('逐行核对三级选择范围、维度、签约套数和费用归因',()=>{
  for(const {row,path} of marketingPathRows(items)){
    const scope=marketingScope(filter,row);
    assert.equal(scopeName(scope),row.name);
    const expected=['渠道',...['城市群','城市','项目'].slice(path.length)];
    assert.deepEqual(dimensions(scope),expected);
    const result=conversionAttribution(records,scope,'contracts','channel');
    assert.equal(result.current,row.contracts);
    assert.ok(Math.abs(expenseAttribution(records,scope)!.current-row.fee)<0.005);
  }
});

test('展开不选中，点击三个层级可切换高亮，重复点击恢复整体范围',async()=>{
  const {createElement,useRef}=await import('react');
  const {renderToString}=await import('react-dom/server');
  const {useMarketingTree}=await import('../src/hooks/useMarketingTree');
  const group=items[0],city=group.children![0],project=city.children![0];
  const steps=[group,city,project,project];
  const seen:string[]=[];
  function Probe(){
    const state=useMarketingTree(items,'','root');
    const step=useRef(0);
    const phase=step.current++;
    seen.push(state.current?.name ?? tree.name);
    if(phase===0)state.toggleAll();
    else if(phase<=steps.length){
      assert.ok(state.allOpen);
      if(state.current)assert.match(state.rowClassName(state.current),/selected/);
      state.onRow(steps[phase-1]).onClick();
    }
    return null;
  }
  renderToString(createElement(Probe));
  assert.deepEqual(seen,[tree.name,tree.name,group.name,city.name,project.name,tree.name]);
});
