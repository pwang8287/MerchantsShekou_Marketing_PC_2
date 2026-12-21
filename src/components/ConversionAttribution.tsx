import { useState,useMemo } from 'react';
import { RightOutlined } from '@ant-design/icons';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { conversionAttribution,type AttributionDimension,type ConversionStageKey } from '../utils/conversionAttribution';
import { AttributionResult } from './AttributionResult';
import { InsetSelector } from './InsetSelector';
import { stages } from './ConversionFunnel';
import { OrganizationContributionDrawer } from './OrganizationContributionDrawer';

interface Props { rows:MarketingPerformanceMetric[]; filter:DashboardFilter; metric:ConversionStageKey }
const options:{label:string;value:AttributionDimension}[]=[
  {label:'渠道',value:'channel'},{label:'城市群',value:'group'},
  {label:'城市公司',value:'organization'},{label:'项目',value:'project'},
];

export function ConversionAttribution({rows,filter,metric}:Props){
  const [mode,setMode]=useState<'yoy'|'mom'>('mom');
  const [dimension,setDimension]=useState<AttributionDimension>('channel');
  const [open,setOpen]=useState(false);
  const effective=filter.periodType==='year'?'yoy':mode;
  const analysis=useMemo(()=>conversionAttribution(rows,filter,metric,filter.project?'channel':dimension,effective),
    [rows,filter,metric,dimension,effective]);
  const unit=stages.find(stage=>stage.key===metric)?.unit;
  const selector=!filter.project && <InsetSelector<AttributionDimension> ariaLabel="归因分析维度" fullWidthTrack
    value={dimension} options={options} onChange={setDimension}/>;
  return <>
    <div className="flex justify-between items-center mt-3">
      {filter.periodType!=='year'?<InsetSelector<'yoy'|'mom'> ariaLabel="同比环比" selectedTone="primary"
        value={mode} options={[{value:'yoy',label:'同比'},{value:'mom',label:'环比'}]} onChange={setMode}/>:<span/>}
      {!filter.project&&<button className="link-button" onClick={()=>setOpen(true)}>查看更多 <RightOutlined/></button>}
    </div>
    <AttributionResult analysis={analysis} mode={effective} selector={selector} unit={unit}/>
    <OrganizationContributionDrawer open={open} onClose={()=>setOpen(false)} filter={filter} metric={metric}/>
  </>;
}
