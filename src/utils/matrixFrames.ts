import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { buildAdvisorReceptionMatrix,buildReceptionHistory } from './advisorReceptionMatrix';
import { calendarBounds,formatStatisticsPeriod } from './statisticsPeriod';
export function buildMatrixFrames(rows:MarketingPerformanceMetric[],filter:DashboardFilter,dimension:'project'|'advisor',count:number):ReturnType<typeof buildReceptionHistory>{
 if(filter.periodType!=='year')return buildReceptionHistory(rows,filter,dimension,count);
 const start=filter.metricDateRange?.[0]||`${filter.period[0]}-01`;
 const end=filter.metricDateRange?.[1]||filter.metricDate||calendarBounds('month',filter.period[1]).end;
 return [{month:formatStatisticsPeriod(filter),start,end,result:buildAdvisorReceptionMatrix(rows,filter,dimension)}];
}
