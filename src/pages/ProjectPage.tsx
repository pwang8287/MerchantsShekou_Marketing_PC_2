import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { KpiCards } from '../components/KpiCards';
import { ConversionAnalysis } from '../components/ConversionAnalysis';
import { BusinessTable } from '../components/BusinessTable';
import { Panel } from '../components/Panel';
import { ProjectInfo } from '../components/ProjectInfo';
import { CustomerStructure } from '../components/CustomerStructure';
export default function ProjectPage(){
 const {project=''}=useParams();const scope=useMemo(()=>({project,organization:'',organizationNames:[],city:'',region:''}),[project]);const {rows,filter,filtered,summary}=useDashboard(scope);
 const benchmark=summary.visitPeople?summary.contracts/summary.visitPeople*100:0;
 return <div className="dashboard dashboard-detail"><div className="project-summary"><ProjectInfo project={project}/><div className="project-summary-right"><Panel title="营销指标"><KpiCards rows={rows} filter={filter} grouped/></Panel></div></div><ConversionAnalysis rows={rows} filter={filter}/><CustomerStructure rows={filtered}/><BusinessTable kind="advisor" tabs filter={filter} benchmark={benchmark}/></div>;
}
