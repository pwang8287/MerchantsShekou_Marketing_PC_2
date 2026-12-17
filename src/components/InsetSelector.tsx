import { ConfigProvider,Segmented } from 'antd';
import { fontSize,token } from '../utils/theme';
interface InsetSelectorProps<T extends string> {value:T;onChange:(value:T)=>void;options:{label:string;value:T}[];ariaLabel:string;selectedTone?:'text'|'primary';fullWidthTrack?:boolean;}
export function InsetSelector<T extends string>({value,onChange,options,ariaLabel,selectedTone='text',fullWidthTrack=false}:InsetSelectorProps<T>){
 const theme={components:{Segmented:{trackBg:token('color-analysis-switch-bg'),itemSelectedBg:token('color-surface'),itemSelectedColor:token(selectedTone==='primary'?'color-primary':'color-analysis-switch-selected'),itemColor:token('color-muted'),itemHoverColor:token('color-text'),itemHoverBg:token('color-soft'),itemActiveBg:token('color-soft'),trackPadding:2,controlHeight:32,fontSize:fontSize('xs'),borderRadius:Number.parseFloat(token('radius-analysis-switch')),borderRadiusSM:Number.parseFloat(token('radius-small')),boxShadowTertiary:token('shadow-analysis-switch')}}};
 return <ConfigProvider theme={theme}><Segmented className={fullWidthTrack?'analysis-dimension-selector':undefined} aria-label={ariaLabel} value={value} onChange={next=>onChange(next as T)} options={options.map(option=>({value:option.value,label:<span className={option.value===value?'analysis-view-label selected':'analysis-view-label'}>{option.label}</span>}))}/></ConfigProvider>;
}
