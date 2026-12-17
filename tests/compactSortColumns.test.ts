import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement,Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ColumnType,ColumnsType } from 'antd/es/table';
import { compactSortColumns } from '../src/components/CompactSortColumns';
interface Row {name:string;amount:number;}
test('首列不可排序，其余保留原排序能力和原始列元数据',()=>{
 const compare=(a:Row,b:Row)=>a.amount-b.amount;
 const source:ColumnsType<Row>=[{key:'name',title:'项目名称',sorter:true},{key:'amount',title:'签约金额',sorter:compare},{key:'status',title:'阶段'}];
 const result=compactSortColumns(source) as ColumnType<Row>[];
 assert.equal(result[0].sorter,undefined);assert.equal(result[1].sorter,compare);assert.equal(result[2].sorter,undefined);
 assert.equal(source[0].title,'项目名称');assert.equal((source[0] as ColumnType<Row>).sorter,true);assert.equal(source[1].title,'签约金额');
});
test('受控排序与实际查询一致，箭头跟随排序列高亮',()=>{
 const source:ColumnsType<Row>=[{key:'name',title:'项目名称'},{key:'amount',title:'签约金额',sorter:true}];
 const result=compactSortColumns(source,{sortField:'amount',sortOrder:'descend'}) as ColumnType<Row>[];
 const amount=result[1];assert.equal(amount.sortOrder,'descend');
 assert.equal(amount.key,'amount');assert.equal(amount.sorter,true);
 const title=typeof amount.title==='function'?amount.title({sortColumns:[{column:amount,order:'descend'}]}):amount.title;
 const html=renderToStaticMarkup(createElement(Fragment,null,title));
 assert.ok(html.includes('签约金额'));assert.ok(html.includes('class="active"'));
 assert.ok(!html.includes('width="8px"'));
});
