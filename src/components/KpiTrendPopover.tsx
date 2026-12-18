import { Popover } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';
import type { DashboardFilter, KpiKey, MarketingPerformanceMetric } from '../types';
import { KpiTrend } from './KpiTrend';

interface KpiTrendPopoverProps {
  rows: MarketingPerformanceMetric[];
  filter: DashboardFilter;
  metric: KpiKey;
  label: string;
  home: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const homeClasses = { root: 'home-trend-overlay', body: 'home-trend-frame' };

export function KpiTrendPopover(props: KpiTrendPopoverProps) {
  const { rows, filter, metric, home, label, open, onOpenChange } = props;
  const content = <KpiTrend home={home} rows={rows} filter={filter} metric={metric} mode="cumulative"/>;
  return (
    <Popover trigger="click" placement="bottom" destroyOnHidden content={content}
      open={open} onOpenChange={onOpenChange} classNames={home ? homeClasses : undefined}>
      <button type="button" className="trend-trigger" aria-label={label + '累计趋势'} aria-expanded={open}>
        <LineChartOutlined/>
      </button>
    </Popover>
  );
}
