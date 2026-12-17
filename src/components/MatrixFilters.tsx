import { Segmented,Button,ConfigProvider } from 'antd';
import type { MatrixFiltersState,BubbleSize } from '../hooks/useMatrixFilters';
import { Panel } from './Panel';
import { CityDot } from './CityDot';
import { matrixControlTheme } from '../utils/matrixControlTheme';
const tiers=['全部','一线城市','新一线城市','二线城市','三四线城市'];
export function MatrixFilters({state}:{state:MatrixFiltersState}){
 return <ConfigProvider theme={matrixControlTheme()}><Panel className="matrix-controls-panel"><div className="matrix-city-row"><span className="matrix-control-label">城市群组</span><Segmented className="matrix-segment" size="small" options={tiers} value={state.tier} onChange={value=>state.setTier(String(value))}/><div className="matrix-city-legend"><Button size="small" type={!state.city?'primary':'text'} onClick={()=>state.setCity('')}>全部城市</Button>{state.cities.map(city=><Button type="text" size="small" key={city} aria-pressed={state.city===city} className={`matrix-city-button ${state.city===city?'selected':state.city?'dimmed':''}`} onClick={()=>state.setCity(state.city===city?'':city)}><CityDot city={city} cities={state.colorCities}/><span>{city}</span><span className="matrix-city-count">（{state.cityCounts[city]||0}项目）</span></Button>)}</div></div>
 <div className="matrix-controls-row"><div className="matrix-control-group"><span className="matrix-control-label">气泡大小</span><Segmented className="matrix-segment" size="small" options={[{label:'签约金额',value:'amount'},{label:'签约套数',value:'contracts'},{label:'成交周期',value:'cycle'}]} value={state.size} onChange={value=>state.setSize(value as BubbleSize)}/></div><div className="matrix-control-group"><span>项目阶段</span><Segmented className="matrix-segment" size="small" options={[{label:'全部',value:'全部'},{label:'新盘',value:'新开盘'},{label:'持销',value:'持续销售'},{label:'尾盘',value:'尾盘'}]} value={state.stage} onChange={value=>state.setStage(String(value))}/></div></div></Panel></ConfigProvider>;
}
