import type { DashboardFilter, KpiKey, MarketingPerformanceMetric } from '../types';
import { kpiDateRange, selectKpiDateRows } from './kpiDaily';
import { summarize } from './metrics';
import { buildEfficiencyTrendData } from './efficiencyTrendData';
import { kpiDefinitions, kpiValue } from './kpiDrilldown';
export interface KpiTrendContext {
  key: KpiKey;
  mode: 'cumulative';
  filter: DashboardFilter;
  rows: MarketingPerformanceMetric[];
}
export interface KpiTrendPoint {
  date: string;
  start: string;
  end: string;
  value: number | null;
}
export function buildKpiTrend(context: KpiTrendContext) {
  const { key, mode, rows, filter } = context;
  const selected = kpiDateRange(filter, mode);
  const ranges: { date: string; start: string; end: string }[] = [];
  const trend = buildEfficiencyTrendData(rows, filter);
  const grain = filter.periodType === 'quarter' ? 'quarter' : filter.periodType === 'year' ? 'year' : 'month';
  const description = trend.description;
  ranges.push(...trend.points.map(point => ({date:point.label,start:point.start,end:point.end})));

  const points: KpiTrendPoint[] = ranges.map((range) => ({
    ...range,
    value: trendValue(context,range.start,range.end),
  }));
  return {
    ...kpiDefinitions[key],
    mode,
    grain,
    description,
    points,
    start: ranges[0]?.start || selected.start,
    end: selected.end,
    selectedStart: selected.start,
    total: trendValue(context,selected.start,selected.end),
    latest: points[points.length - 1]?.value ?? null,
  };
}

function trendValue(context:KpiTrendContext,start:string,end:string) {
    const {rows,filter,mode,key}=context;
    const facts = selectKpiDateRows(rows, filter, { start, end, mode });
    if (
      !facts.length ||
      ((key === 'visitPeople' || key === 'subscriptionUnits') &&
        facts.some((r) => r[key] === undefined))
    )
      return null;
    return key === 'fee' ? summarize(facts).fee : kpiValue(summarize(facts), key);
  }
