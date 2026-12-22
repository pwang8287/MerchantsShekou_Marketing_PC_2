import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement,useRef } from 'react';
import { renderToString } from 'react-dom/server';
import type { TableQuery } from '../src/api/table';
import { queryMockTable } from '../src/mocks/tableService';
import { selectOrganization } from '../src/utils/globalFilters';
import { useMarketingSelection } from '../src/hooks/useMarketingSelection';
import { businessColumns } from '../src/components/BusinessColumns';

const query:TableQuery={
  kind:'project',stage:'全部',page:1,pageSize:20,search:'',sortField:'fee',sortOrder:'descend',
  filter:{organization:'',region:'',city:'',project:'',period:['2026-11','2026-11'],periodType:'month',
    periodAnchor:'2026-11',channel:'',customer:'',basis:'签约口径'},
};

test('三张表独立汇总后排序分页，金额一致且无树形行',()=>{
  const totals=[];
  for(const [level,count] of [['group',7],['organization',29],['project',30]] as const){
    const first=queryMockTable({...query,level});
    assert.equal(first.total,count);
    const rest=count>20?queryMockTable({...query,level,page:2}).items:[];
    const rows=[...first.items,...rest];
    assert.equal(rows.length,count);
    assert.equal(new Set(rows.map(row=>row.id)).size,count);
    assert.ok(rows.every((row,i)=>row.level===level&&!row.children&&(!i||row.fee<=rows[i-1].fee)));
    totals.push(rows.reduce((sum,row)=>sum+Math.round(row.fee*100),0));
    const cols=businessColumns({level,kind:'project',year:false,benchmark:0,open:()=>{}});
    assert.equal(cols.some(col=>col.key==='salesStatus'),level==='project');
    for(const key of ['fee','nonTransaction','feeUsage','nonTransactionUsage'])assert.ok(cols.some(col=>col.key===key));
  }
  assert.equal(new Set(totals).size,1);
});

test('按当前层级名称搜索，组织筛选保留，项目阶段只对项目生效',()=>{
  const filter=selectOrganization(query.filter,'东部城市群');
  const scoped={...query,filter,stage:'新开盘'};
  assert.equal(queryMockTable({...scoped,level:'group',search:'东部'}).total,1);
  assert.equal(queryMockTable({...scoped,level:'organization',search:'上海'}).total,1);
  assert.equal(queryMockTable({...scoped,level:'organization',search:'深圳'}).total,0);
  assert.deepEqual(queryMockTable({...scoped,level:'project',search:'上海'}).items.map(row=>row.name),['上海·招商苏河玺']);
});

test('行选择可取消，页签切换后不恢复上次的高亮',()=>{
  const items=queryMockTable({...query,level:'group'}).items;
  const seen:string[]=[];
  function Probe(){
    const step=useRef(0);
    const index=step.current++;
    const state=useMarketingSelection(items,index===4?'organization':'group');
    seen.push(state.current?.name??'');
    if(index<4)state.onRow(items[0]).onClick();
    return null;
  }
  renderToString(createElement(Probe));
  assert.deepEqual(seen.slice(0,4),['',items[0].name,'',items[0].name]);
  assert.equal(seen.at(-1),'');
});

test('项目名称拆分城市后仅展示文本，不提供详情跳转按钮',()=>{
  const project=queryMockTable({...query,level:'project'}).items[0];
  const [column]=businessColumns({level:'project',kind:'project',year:false,benchmark:0,open:()=>assert.fail()});
  if(!('render' in column) || !column.render)assert.fail('缺少项目名称列');
  const cell=column.render(project.name,project,0);
  const html=renderToString(createElement('div',null,cell as import('react').ReactNode));
  assert.ok(html.includes(project.name.replace(`${project.city}·`,'')));
  assert.ok(!html.includes(project.city));
  assert.doesNotMatch(html,/<button|<a\s|项目详情/);
});
