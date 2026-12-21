import { ExpenseOverview } from '../components/ExpenseOverview';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { KpiCards } from '../components/KpiCards';
import { ConversionAnalysis } from '../components/ConversionAnalysis';
import { ConversionComparison } from '../components/ConversionComparison';
import { PropertyDistribution } from '../components/PropertyDistribution';
import { BusinessTable } from '../components/BusinessTable';
export default function MarketingPage(){
 const {organization}=useParams();const scope=useMemo(()=>organization?{organization,organizationNames:[],organizationLabel:organization,city:'',region:'',project:''}:undefined,[organization]);
 const dashboard=useDashboard(scope);const {rows,filter,filtered,summary}=dashboard;const benchmark=summary.visitPeople?summary.contracts/summary.visitPeople*100:0;
 return <div className="dashboard">
   <KpiCards rows={rows} filter={filter}/>
   <ConversionAnalysis rows={rows} filter={filter}/>
   {import.meta.env.VITE_USE_MOCK!=='false' && <ExpenseOverview key={organization || 'root'} {...dashboard}/>}
   <ConversionComparison rows={filtered} filter={filter}/>
   <PropertyDistribution rows={filtered} filter={filter}/>
   <BusinessTable projectRows={rows} filter={filter} benchmark={benchmark}/>
 </div>;
}
