import { useEffect } from 'react';
import { useLocation,useMatch,useNavigate } from 'react-router-dom';
import { useMatrixChannelStore } from '../stores/matrixChannel';
import { useDashboardStore,defaultFilter } from '../stores/dashboard';
import { selectOrganization,commitPeriod,changePeriodType } from '../utils/globalFilters';
import type { DashboardFilter,StatisticsPeriodType } from '../types';
export function useGlobalFilters(){
 const {filter,setFilter,status}=useDashboardStore(),location=useLocation(),navigate=useNavigate();
 const city=useMatch('/marketing-analysis/city/:organization')?.params.organization;
 const project=useMatch('/marketing-analysis/project/:project')?.params.project;
 useEffect(()=>{if(!project&&(filter.periodType==='quarter'||filter.periodType==='custom'))setFilter(changePeriodType(filter,'month'));},[project,filter,setFilter]);
 function organization(value:string){
  const next=selectOrganization(filter,value);setFilter(next);
  if(location.pathname==='/multi-analysis')return;
  navigate(next.organization?`/marketing-analysis/city/${encodeURIComponent(next.organization)}`:'/marketing-analysis');
 }
 function reset(){setFilter(defaultFilter());if(location.pathname==='/multi-analysis')useMatrixChannelStore.getState().reset();if(city)navigate('/marketing-analysis');}
 function update(next:Partial<DashboardFilter>){setFilter(commitPeriod(filter,next));}
 function changeType(type:StatisticsPeriodType){setFilter(changePeriodType(filter,type));}
 function changeProject(value:string){navigate(`/marketing-analysis/project/${encodeURIComponent(value)}`);}
 return {filter,city,project,multidimensional:location.pathname==='/multi-analysis',loading:status==='loading',organization,reset,update,changeType,changeProject,back:()=>navigate('/marketing-analysis')};
}
