import { Button,ConfigProvider } from 'antd';
import { LeftOutlined } from '@ant-design/icons';
import { useGlobalFilters } from '../hooks/useGlobalFilters';
import { OrganizationSelector } from './OrganizationSelector';
import { PeriodControls } from './PeriodControls';
import { MatrixChannelSelector } from './MatrixChannelSelector';
import { ProjectSelector } from './ProjectSelector';
import tree from '../mocks/organizationTree.json';
import { filterTheme } from '../utils/filterTheme';
export function GlobalFilters(){
 const state=useGlobalFilters();
 return <ConfigProvider theme={filterTheme()}><section className="filter-bar" aria-label="全局筛选">
 {state.project?<><Button type="text" className="project-return" icon={<LeftOutlined/>} onClick={state.back}>返回首页</Button><ProjectSelector value={state.project} onChange={state.changeProject}/></>:<OrganizationSelector value={state.city||state.filter.organizationLabel||tree.name} onChange={state.organization} disabled={state.loading}/>}
 <div className="period-filter"><span className="caption">统计周期</span><PeriodControls filter={state.filter} extended={!!state.project} onChange={state.update} onTypeChange={state.changeType}/></div>
 {state.multidimensional&&<MatrixChannelSelector disabled={state.loading}/>}
 <Button disabled={state.loading} onClick={state.reset}>重置筛选</Button>
 </section></ConfigProvider>;
}
