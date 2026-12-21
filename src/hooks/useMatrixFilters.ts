import { useMemo,useState,useEffect } from 'react';
import type { DashboardFilter,MarketingPerformanceMetric } from '../types';
import { matrixAnalysisFilter,matrixPopulation } from '../utils/matrixChannels';
import { useMatrixChannelStore } from '../stores/matrixChannel';
import { filterMatrixVisibility } from '../utils/matrixVisibility';
export { tierForCity } from '../utils/matrixVisibility';
import { filterRows,groupRows } from '../utils/metrics';
import { compactMatrixRecords } from '../mocks/matrixData';
import { splitAdvisorRecords } from '../mocks/advisors';

import { isProjectOnly, type MatrixYMetric } from '../utils/matrixYAxis';
import type { BubbleSize } from '../utils/matrixBubbleSize';
export type { BubbleSize } from '../utils/matrixBubbleSize';
export function useMatrixFilters(rows:MarketingPerformanceMetric[],filter:DashboardFilter){
 const [tier,setTier]=useState('全部'),[city,setCity]=useState(''),[stage,setStage]=useState('全部'),[size,setSize]=useState<BubbleSize>('amount'),[project,setProject]=useState(''),[search,setSearch]=useState('');
 const [yMetric,setYMetric]=useState<MatrixYMetric>('dailyPeople');
 const projectOnly=isProjectOnly(size,yMetric);
 const {selection,channelGroup,subChannel}=useMatrixChannelStore();
 useEffect(()=>{setProject('');},[channelGroup,subChannel]);
 const analysisFilter=useMemo(()=>matrixAnalysisFilter(filter,{selection,channelGroup,subChannel}),[filter,selection,channelGroup,subChannel]);
 const compactRows=useMemo(()=>compactMatrixRecords(rows),[rows]);
 const population=useMemo(()=>matrixPopulation(compactRows,{selection,channelGroup,subChannel}),[compactRows,channelGroup]);
 const eligible=useMemo(()=>filterMatrixVisibility(population,{tier,city:'',stage}),[population,tier,stage]);
 const cities=useMemo(()=>[...new Set(filterRows(eligible,analysisFilter).map(row=>row.city))],[eligible,analysisFilter]);
 const colorCities=useMemo(()=>[...new Set(rows.map(row=>row.city))].sort(),[rows]);
 const cityCounts=useMemo(()=>Object.fromEntries(cities.map(city=>[city,new Set(filterRows(eligible,analysisFilter).filter(row=>row.city===city).map(row=>row.project)).size])),[cities,eligible,analysisFilter]);
 const common=useMemo(()=>eligible.filter(row=>!city||row.city===city),[eligible,city]);
 const advisorRows=useMemo(()=>projectOnly?[]:population.some(row=>row.advisorId||row.advisor)?population:splitAdvisorRecords(population,[...new Set(rows.map(row=>row.project))].sort()),[population,rows,projectOnly]);
 const visibleProjects=useMemo(()=>[...new Set(filterRows(common,analysisFilter).map(row=>row.project))],[common,analysisFilter]);
 useEffect(()=>{setProject(value=>value&&!visibleProjects.includes(value)?'':value);},[visibleProjects]);
 const list=useMemo(()=>groupRows(filterRows(common,analysisFilter),'project').filter(row=>row.name.toLowerCase().includes(search.trim().toLowerCase())),[common,analysisFilter,search]);
 function resetCity(){setCity('');}
 const setters={setTier:(value:string)=>{setTier(value);resetCity();},setCity:(value:string)=>{setCity(value);},setStage:(value:string)=>{setStage(value);resetCity();},setSize,setProject,setSearch};

 return {tier,city,stage,size,yMetric,setYMetric,projectOnly,channelGroup,subChannel,project,search,analysisFilter,cities,colorCities,cityCounts,common,population,visibleProjects,advisorRows,list,...setters};
}
export type MatrixFiltersState=ReturnType<typeof useMatrixFilters>;
