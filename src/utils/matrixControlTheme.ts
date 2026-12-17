import type { ThemeConfig } from 'antd';
import { fontSize,token } from './theme';
export function matrixControlTheme():ThemeConfig{
 const primary=token('color-primary'),surface=token('color-surface');
 return {token:{fontSize:fontSize('xs'),controlHeightSM:27},components:{
  Segmented:{borderRadius:Number.parseFloat(token('radius-small')),borderRadiusSM:Number.parseFloat(token('radius-small')),borderRadiusXS:Number.parseFloat(token('radius-small')),trackBg:surface,itemSelectedBg:primary,itemSelectedColor:surface,itemColor:token('color-secondary'),itemHoverColor:token('color-text'),itemHoverBg:token('color-soft'),trackPadding:2},
  Slider:{controlSize:12,controlHeight:12,railSize:6,handleSize:8,handleSizeHover:8,handleLineWidth:2,handleLineWidthHover:2,railBg:token('color-border'),railHoverBg:token('color-border'),trackBg:token('color-accent'),trackHoverBg:token('color-accent'),handleColor:token('color-accent'),handleActiveColor:primary,handleColorDisabled:token('color-accent'),colorBgElevated:token('color-playback-handle')},
  Button:{colorBgContainerDisabled:token('color-playback-disabled'),colorTextDisabled:surface},
  Input:{controlHeightSM:24}
 }};
}
