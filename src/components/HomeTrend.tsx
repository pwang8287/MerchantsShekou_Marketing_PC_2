import { Empty } from 'antd';
import { homeTrendOption, type TrendData } from '../charts/homeTrend';
import { BaseChart } from './BaseChart';
import '../styles/homeTrend.css';

interface HomeTrendProps {
  tone: string;
  data: TrendData;
  color: string;
  digits: number;
  latest: string;
}

export function HomeTrend({ tone, data, color, digits, latest }: HomeTrendProps) {
  const empty = data.points.every(point => point.value == null);
  const period = data.grain === 'quarter' ? '季度' : data.grain === 'year' ? '年度' : '月度';
  return <section className={`home-trend numeric ${tone}`} aria-label={data.label + '趋势'}>
    <header>
      <h3 className="flex items-center gap-2">
        {data.label}<span>{data.description}趋势</span>
      </h3>
      <div className="home-trend-value flex items-baseline gap-2">
        {latest}<span>{data.unit}</span>
      </div>
    </header>
    {empty ? <div className="chart-shell short-chart grid place-items-center">
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="所选周期暂无数据"/>
    </div> : <BaseChart option={homeTrendOption(data, color, digits)} className="short-chart"/>}
    <footer className="flex items-center gap-4">
      <span>历史{period}值</span><span>末期值</span>
      <time className="ml-auto" dateTime={data.end}>统计至 {data.end}</time>
    </footer>
  </section>;
}
