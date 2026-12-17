import { useMemo,useRef,useState } from 'react';
import type { ECharts } from 'echarts';
import { SectionTabs } from './SectionTabs';
import { InsetSelector } from './InsetSelector';
import { ArrowRightOutlined } from '@ant-design/icons';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { buildPropertyDistribution,sumPropertyDistribution,type PropertyMetric } from '../utils/propertyDistribution';
import { channelRankingDimensions,type ChannelRankingDimension } from '../utils/channelRanking';
import { BaseChart } from './BaseChart';
import { Panel } from './Panel';
import { propertyDonutOption } from '../charts/propertyDonut';
import { withAverage } from '../charts/common';
import { propertyBarOption } from '../charts/propertyBar';
import { DataState } from './DataState';
const tabs:{key:PropertyMetric;label:string}[]=[{key:'contracts',label:'签约套数'},{key:'subscriptionUnits',label:'认购套数'},{key:'available',label:'可售套数'}];
export function PropertyDistribution({rows,filter}:{rows:MarketingPerformanceMetric[];filter:DashboardFilter}){
 const donut=useRef<ECharts|null>(null);
 const [metric,setMetric]=useState<PropertyMetric>('contracts'),[property,setProperty]=useState(''),[area,setArea]=useState(''),[selected,setSelected]=useState<ChannelRankingDimension>('group');
 const cells=useMemo(()=>buildPropertyDistribution(rows,filter.period[1]),[rows,filter.period]);
 const options=channelRankingDimensions(filter),dimension=options.includes(selected)?selected:options[0],name=tabs.find(tab=>tab.key===metric)!.label;
 const propertyItems=useMemo(()=>sumPropertyDistribution(cells,'property',metric),[cells,metric]);
 const matched=useMemo(()=>cells.filter(cell=>!property||cell.property===property),[cells,property]);
 const areas=useMemo(()=>withAverage(sumPropertyDistribution(matched,'area',metric),'面积段均值'),[matched,metric]);
 const organizations=useMemo(()=>withAverage(sumPropertyDistribution(matched.filter(cell=>!area||cell.area===area),dimension,metric),'均值'),[matched,area,dimension,metric]);
 function changeMetric(value:string){setMetric(value as PropertyMetric);setArea('');setProperty('');}
 return <Panel className="property-distribution"><SectionTabs ariaLabel="业态分布统计指标" compact value={metric} onChange={changeMetric} items={tabs}/><p className="caption property-distribution-hint">点击业态查看面积段分布，点击面积段查看对应组织分布</p><DataState empty={!cells.length}><div className="distribution-grid"><BaseChart className="property-donut-chart" option={propertyDonutOption(propertyItems,property,()=>({width:donut.current?.getWidth()||500,height:donut.current?.getHeight()||246}),name)} onReady={chart=>{donut.current=chart;}} onClick={event=>{setProperty(property===event.name?'':event.name||'');setArea('');}}/><span className="flow-arrow"><ArrowRightOutlined/></span>
 <div className="inner-panel"><header className="property-chart-heading"><h3>{property||'全部业态'} · {name} · 面积段分析</h3></header><BaseChart className="property-bar-chart" option={propertyBarOption(areas,area,true)} onClick={event=>{if(event.name&&event.name!=='面积段均值')setArea(area===event.name?'':event.name);}}/></div><span className="flow-arrow"><ArrowRightOutlined/></span><div className="inner-panel"><header className="property-chart-heading"><h3>{area||'全部面积段'} · {name}</h3><InsetSelector ariaLabel="业态组织分布维度" value={dimension} options={options.map(value=>({value,label:{group:'城市群',organization:'城市',project:'项目'}[value]}))} onChange={value=>setSelected(value as ChannelRankingDimension)}/></header><BaseChart className="property-bar-chart" option={propertyBarOption(organizations)}/></div></div></DataState></Panel>;
}
