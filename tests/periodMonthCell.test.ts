import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import dayjs from 'dayjs';
import { PeriodMonthCell,isFutureMonth } from '../src/components/PeriodMonthCell';
const now=dayjs('2026-11-12');
const cell=(month:string,selectedMonth:string)=>renderToStaticMarkup(createElement(PeriodMonthCell,{value:dayjs(month),selectedMonth,now}));
test('当前月份按机器年月识别，区别历史及已选月份',()=>{
 const current=cell('2026-11','2026-10');
 assert.match(current,/aria-current="date"/);assert.doesNotMatch(current,/period-current-dot/);assert.match(current,/十一月/);
 assert.doesNotMatch(cell('2025-11','2026-10'),/aria-current|period-current-dot/);
 assert.doesNotMatch(cell('2026-10','2026-10'),/aria-current|period-current-dot/);
 assert.match(cell('2026-11','2026-11'),/current selected/);
 assert.match(cell('2026-10','2026-10'),/period-month-cell  selected/);
 assert.doesNotMatch(cell('2026-11','2026-10'),/current selected/);
});

test('未来月份包含未来年份均禁选，当月及历史月份可选',()=>{
 assert.equal(isFutureMonth(dayjs('2026-12'),now),true);
 assert.equal(isFutureMonth(dayjs('2027-01'),now),true);
 assert.equal(isFutureMonth(dayjs('2026-11-30'),now),false);
 assert.equal(isFutureMonth(dayjs('2025-12'),now),false);
 assert.match(cell('2026-12','2026-10'),/future/);
 assert.match(cell('2026-12','2026-10'),/aria-disabled="true"/);
});
