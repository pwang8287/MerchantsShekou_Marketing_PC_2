import type { ThemeConfig } from 'antd';
import { fontSize,token } from './theme';
export function filterTheme():ThemeConfig {
 const primary=token('color-primary'),soft=token('color-soft'),surface=token('color-surface');
 return {token:{controlHeight:36,borderRadius:6,fontSize:fontSize('xs')},components:{
  Collapse:{paddingSM:0,marginSM:0,headerPadding:0,contentPadding:0,borderlessContentPadding:0,headerBg:surface,contentBg:surface,borderlessContentBg:surface},
  Input:{controlHeight:32,colorBgContainer:token('color-filter-search'),activeShadow:'0 0 0 2px var(--color-focus)'},
  Select:{colorBgContainer:soft,colorBorder:token('color-filter-border'),colorText:primary,optionSelectedBg:soft,optionFontSize:fontSize('sm')},
  DatePicker:{cellBgDisabled:token('color-transparent'),colorFillSecondary:token('color-transparent'),colorBgContainer:soft,colorBorder:token('color-filter-border'),colorText:primary,borderRadiusSM:Number.parseFloat(token('radius-month-selection')),withoutTimeCellHeight:36},
  Radio:{buttonBg:surface,buttonColor:token('color-secondary'),buttonCheckedBg:soft,buttonPaddingInline:14},
  Button:{defaultColor:token('color-secondary'),defaultBorderColor:token('color-border'),defaultHoverBg:soft}
 }};
}
