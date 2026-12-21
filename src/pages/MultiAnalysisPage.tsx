import { useDashboard } from '../hooks/useDashboard';
import { useMatrixFilters } from '../hooks/useMatrixFilters';
import { MatrixFilters } from '../components/MatrixFilters';
import { ReceptionMatrix } from '../components/ReceptionMatrix';
import { MatrixProjectList } from '../components/MatrixProjectList';
import { BusinessTable } from '../components/BusinessTable';
export default function MultiAnalysisPage(){
 const {rows,filter,summary}=useDashboard(),state=useMatrixFilters(rows,filter);
 const projects=state.project?[state.project]:state.list.map(item=>item.name);
 return <div className="dashboard"><MatrixFilters state={state}/><div className="matrix-layout"><div className="matrix-charts"><ReceptionMatrix rows={state.population} filter={state.analysisFilter} dimension="project" yMetric={state.yMetric} size={state.size} cities={state.colorCities} project={state.project} visibleProjects={state.visibleProjects} onProjectSelect={state.setProject}/>
 {!state.projectOnly && <ReceptionMatrix rows={state.advisorRows} filter={state.analysisFilter} dimension="advisor" size={state.size} cities={state.colorCities} project={state.project} visibleProjects={state.visibleProjects}/>}
 </div><MatrixProjectList items={state.list} search={state.search} selected={state.project} cities={state.colorCities} onSearch={state.setSearch} onSelect={state.setProject}/></div><BusinessTable kind="advisor" projects={projects} filter={state.analysisFilter} benchmark={summary.visitPeople?summary.contracts/summary.visitPeople*100:0}/></div>;
}
