import { Button,ConfigProvider } from 'antd';
import { useGlobalFilters } from '../hooks/useGlobalFilters';
import { OrganizationSelector } from './OrganizationSelector';
import { PeriodControls } from './PeriodControls';
import { MatrixChannelSelector } from './MatrixChannelSelector';
import tree from '../mocks/organizationTree.json';
import { filterTheme } from '../utils/filterTheme';
export function GlobalFilters(){
 const state=useGlobalFilters();
 return <ConfigProvider theme={filterTheme()}><section className="filter-bar" aria-label="全局筛选">
 <OrganizationSelector value={state.city||state.filter.organizationLabel||tree.name} onChange={state.organization} disabled={state.loading}/>
 <div className="period-filter"><span className="caption">统计周期</span><PeriodControls filter={state.filter} extended={false} onChange={state.update} onTypeChange={state.changeType}/></div>
 {state.multidimensional&&<MatrixChannelSelector disabled={state.loading}/>}
 <Button disabled={state.loading} onClick={state.reset}>重置筛选</Button>
 </section></ConfigProvider>;
}
