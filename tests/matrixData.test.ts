import { test } from 'node:test';
import assert from 'node:assert/strict';
import { records,projects } from '../src/mocks/data';
import { compactMatrixRecords } from '../src/mocks/matrixData';
import { splitAdvisorRecords } from '../src/mocks/advisors';
import { summarize } from '../src/utils/metrics';
test('多维模拟保留30项目、每项目5顾问及两年月份，压缩明细并守恒',()=>{
 const compact=compactMatrixRecords(records);
 assert.equal(projects.length,30);
 assert.ok(compact.length<records.length);
 assert.deepEqual([...new Set(compact.map(row=>row.period.slice(0,4)))].sort(),['2025','2026']);
 const advisors=splitAdvisorRecords(compact);
 for(const project of projects){
  const selected=advisors.filter(row=>row.project===project.name);
  assert.equal(new Set(selected.map(row=>row.advisorId)).size,5);
  assert.equal(new Set(selected.map(row=>row.period)).size,24);
 }
 const expected=summarize(records),actual=summarize(advisors);
 for(const metric of ['visitPeople','subscriptionUnits','contracts','amount','fee'] as const)assert.ok(Math.abs(actual[metric]-expected[metric])<.00001);
 assert.equal(compactMatrixRecords([{...records[0],period:'2024-01'},{...records[0],period:'2027-01'}]).length,0);
});
