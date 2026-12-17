import { useState,useMemo } from 'react';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import type { ConversionStageKey } from '../utils/conversionAttribution';
import { summarize,groupRows,filterRows } from '../utils/metrics';
import { Panel } from './Panel';
import { AnalysisViewSwitch,type AnalysisView } from './AnalysisViewSwitch';
import { ConversionFunnel,stages } from './ConversionFunnel';
import { ChannelDonut } from './ChannelDonut';
import { ChannelLegendTable } from './ChannelLegendTable';
import { ConversionAttribution } from './ConversionAttribution';
import { ChannelDrawer } from './ChannelDrawer';
import { DataState } from './DataState';
export function ConversionAnalysis({rows,filter}:{rows:MarketingPerformanceMetric[];filter:DashboardFilter}){
 const [selected,setSelected]=useState<ConversionStageKey|null>(null),[tab,setTab]=useState<AnalysisView>('结构分析'),[hover,setHover]=useState(''),[channel,setChannel]=useState('');
 const filtered=useMemo(()=>filterRows(rows,filter),[rows,filter]);const groups=useMemo(()=>groupRows(filtered,'channel'),[filtered]);
 const metric=selected||'visitPeople',stage=stages.find(item=>item.key===metric)!;
 return <Panel title="客户转化与渠道构成分析" subtitle="点击环节可查看具体环节渠道构成及归因分析"><DataState empty={!filtered.length}><div className="conversion-layout"><div className="funnel-column"><ConversionFunnel summary={summarize(filtered)} selected={selected} onSelect={setSelected}/></div><div>
 <AnalysisViewSwitch value={tab} onChange={setTab}/>
 {tab==='结构分析'?<div className="structure-layout mt-4"><div className="donut-container"><h3>{stage.label}渠道构成</h3><ChannelDonut items={groups.map(row=>({name:row.name,value:row[metric]}))} label={stage.label} unit={stage.unit} active={hover} onHover={setHover} onLeave={()=>setHover('')}/></div><ChannelLegendTable rows={groups} metric={metric} active={hover} onHover={setHover} onLeave={()=>setHover('')} onOpen={setChannel}/></div>:<ConversionAttribution rows={rows} filter={filter} metric={metric}/>}</div></div></DataState>
 <ChannelDrawer channel={channel} filter={filter} metric={metric} onClose={()=>setChannel('')}/></Panel>;
}
