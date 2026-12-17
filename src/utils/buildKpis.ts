import { fmt, summarize } from '../utils/metrics';
import { kpiDateRange, comparableDateRanges, selectKpiDateRows } from '../utils/kpiDaily';
import { comparisonChange } from '../utils/comparison';
import { calendarBounds, periodAnchor, statisticsPeriodPrefix } from '../utils/statisticsPeriod';
import type { KpiMetric, DashboardFilter, MarketingPerformanceMetric } from '../types';

function kpiContext(rows:MarketingPerformanceMetric[],filter:DashboardFilter){
    const cumulative = kpiDateRange(filter, 'cumulative');
    const compare = comparableDateRanges(cumulative, filter);
    const cumulativeRows = selectKpiDateRows(rows, filter, cumulative);
    const s = summarize(cumulativeRows);
    const annual = summarize(
      selectKpiDateRows(rows, filter, {
        start: cumulative.end.slice(0, 4) + '-01-01',
        end: cumulative.end.slice(0, 4) + '-12-31',
        mode: 'cumulative',
      }),
    );
    const annualActual = summarize(
      selectKpiDateRows(rows, filter, {
        start: cumulative.end.slice(0, 4) + '-01-01',
        end: cumulative.end,
        mode: 'cumulative',
      }),
    );
    const type = filter.periodType;
    const calendarType = type && type !== 'custom' ? type : 'year';
    const goalRange = calendarBounds(calendarType, periodAnchor(calendarType, cumulative.end));
    const goalTarget =
      calendarType === 'year'
        ? annual
        : summarize(
            selectKpiDateRows(rows, filter, { ...goalRange, mode: 'cumulative' }),
          );
    const goalActual = type && type !== 'custom' ? s : annualActual;
    const priorRows = selectKpiDateRows(rows, filter, compare.prior);
    const previousRows = selectKpiDateRows(rows, filter, compare.previous);
    const y = summarize(priorRows);
    const p = summarize(previousRows);
 return {cumulative,s,annual,annualActual,type,goalRange,goalTarget,goalActual,cumulativeRows,priorRows,previousRows,y,p};
}
function targetProgress(context:ReturnType<typeof kpiContext>,key: 'subscriptionUnits' | 'contracts') {
      const {goalActual,goalTarget,type,goalRange,cumulative}=context;
      const subscription = key === 'subscriptionUnits';
      const actual = subscription ? goalActual.subscriptionUnits : goalActual.amount;
      const target = subscription ? goalTarget.subscriptionTargetUnits : goalTarget.target;
      const unit = subscription ? '套' : '万元';
      const title =
        type && type !== 'custom'
          ? `${statisticsPeriodPrefix(type)}${subscription ? '认购' : '签约'}目标达成率`
          : `${subscription ? '认购' : '签约'}年度目标达成率`;
      return {
        title,
        rate: target ? (actual / target) * 100 : null,
        actual,
        target,
        unit,
        note: `实际 ${fmt(actual, unit.includes('元') ? 2 : 0)} ${unit}（${goalRange.start} 至 ${cumulative.end}） / 目标 ${fmt(target, unit.includes('元') ? 2 : 0)} ${unit}（${goalRange.start} 至 ${goalRange.end}）`,
      };
    }
const definitions = (
      [
        { key: 'visitPeople', label: '到访人数', unit: '人', note: '独立模拟人数，非到访组数' },
        { key: 'subscriptionUnits', label: '认购套数', unit: '套', note: '认购房源套数口径' },
        {
          key: 'contracts',
          label: '签约套数',
          unit: '套',
          note: '签约房源套数口径',
        },
      ] as const
    );
type Definition=typeof definitions[number];
type Context=ReturnType<typeof kpiContext>;
function unitCost(key:Definition['key'],s:Context['s']) {
  const costs = {
    visitPeople: ['单组到访成本','到访组数',s.visits,'元/组'],
    subscriptionUnits: ['单套认购成本','认购套数',s.subscriptionUnits,'元/套'],
    contracts: ['单套签约成本','签约套数',s.contracts,'元/套'],
  } as const satisfies Record<Definition['key'],readonly [string,string,number,string]>;
  const [label, denominator, count, unit] = costs[key];
  return {label, unit, value: count ? s.fee * 10000 / count : null,
    note: `所选期间营销费用（元）÷ ${denominator}（${fmt(count)}）`};
}
function basicProperties(def:Definition,context:Context){
 const {s,y,p,cumulative,cumulativeRows,priorRows,previousRows,annual,annualActual,type,goalActual,goalRange}=context;
 return {

      ...def,
      value: fmt(s[def.key]),
      cost: unitCost(def.key, s),
      cumulativeRange: `${cumulative.start} 至 ${cumulative.end}`,
      yoy:
        comparisonChange(
          cumulativeRows.length ? s[def.key] : null,
          priorRows.length ? y[def.key] : null,
        ) ?? NaN,
      mom:
        comparisonChange(
          cumulativeRows.length ? s[def.key] : null,
          previousRows.length ? p[def.key] : null,
        ) ?? NaN,
 };
}
function goalProperties(def:Definition,context:Context){
 const {s,y,p,cumulative,cumulativeRows,priorRows,previousRows,annual,annualActual,type,goalActual,goalRange}=context;
 return {
      progress:
        def.key === 'subscriptionUnits'
          ? annual.subscriptionTargetUnits
            ? (annualActual.subscriptionUnits / annual.subscriptionTargetUnits) * 100
            : 0
          : def.key === 'contracts' && annual.target
            ? (annualActual.amount / annual.target) * 100
            : 0,
      annualTarget:
        def.key === 'subscriptionUnits'
          ? annual.subscriptionTargetUnits
          : def.key === 'contracts'
            ? annual.target
            : undefined,
      annualActual:
        def.key === 'subscriptionUnits'
          ? annualActual.subscriptionUnits
          : def.key === 'contracts'
            ? annualActual.amount
            : undefined,
      annualTargetUnit: def.key === 'subscriptionUnits' ? '套' : '万元',
      annualGoalTitle:
        def.key === 'subscriptionUnits' ? '认购年度目标达成率' : '签约年度目标达成率',
      targetProgress:
        def.key === 'subscriptionUnits' || def.key === 'contracts'
          ? targetProgress(context,def.key)
          : undefined,
 };
}
function auxiliaryProperties(def:Definition,context:Context){
 const {s,y,p,cumulative,cumulativeRows,priorRows,previousRows,annual,annualActual,type,goalActual,goalRange}=context;
 return {
      annualConversionRate:
        def.key === 'visitPeople'
          ? annualActual.visitPeople
            ? (annualActual.subscriptionUnits / annualActual.visitPeople) * 100
            : null
          : undefined,
      annualConversionNote:
        def.key === 'visitPeople'
          ? `年初至结束日期：认购 ${fmt(annualActual.subscriptionUnits)} 套 / 到访 ${fmt(annualActual.visitPeople)} 人。按期间汇总比值展示，不代表同一批客户的队列转化率。`
          : undefined,
      conversionProgress:
        def.key === 'visitPeople'
          ? {
              title: `${type && type !== 'custom' ? statisticsPeriodPrefix(type) : '年度'}到访转认购率`,
              rate: goalActual.visitPeople
                ? (goalActual.subscriptionUnits / goalActual.visitPeople) * 100
                : null,
              note: `${goalRange.start} 至 ${cumulative.end}：认购 ${fmt(goalActual.subscriptionUnits)} 套 / 到访 ${fmt(goalActual.visitPeople)} 人。按期间汇总比值展示，不代表同一批客户的队列转化率。`,
            }
          : undefined,
      signedAmount: def.key === 'contracts' ? annualActual.amount : undefined,
 };
}
export function buildKpis(rows:MarketingPerformanceMetric[],filter:DashboardFilter):KpiMetric[]{
 const context=kpiContext(rows,filter);
 return definitions.map(def=>({...basicProperties(def,context),...goalProperties(def,context),...auxiliaryProperties(def,context)}));
}
