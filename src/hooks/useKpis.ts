import { useMemo } from 'react';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { buildKpis } from '../utils/buildKpis';
export function useKpis(rows:MarketingPerformanceMetric[],filter:DashboardFilter){return useMemo(()=>buildKpis(rows,filter),[rows,filter]);}
