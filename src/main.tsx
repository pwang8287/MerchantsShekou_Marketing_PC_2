import { createRoot } from 'react-dom/client';
import { ConfigProvider,App } from 'antd';
import { appLocale } from './utils/dateLocale';
import { AppRouter } from './router/AppRouter';
import './styles/tokens.css';
import './styles/app.css';
import './styles/filters.css';
import './styles/matrix.css';
import './styles/project-kpis.css';
import './styles/table-sort.css';
import './styles/table-viewport.css';
import './styles/chart-tooltip.css';
import { fontSize,themeTokens } from './utils/theme';
const theme={cssVar:true,token:themeTokens(),components:{
 Table:{headerBg:'var(--color-canvas)',headerColor:'var(--color-text)',cellPaddingBlock:10,cellFontSize:fontSize('xs'),rowHoverBg:'var(--color-soft)'},
 Input:{activeShadow:'0 0 0 2px var(--color-focus)'},Select:{optionSelectedBg:'var(--color-soft)'},
 Segmented:{itemSelectedBg:'var(--color-primary)',itemSelectedColor:'var(--color-surface)',itemHoverColor:'var(--color-text)',trackBg:'var(--color-canvas)'},
 TreeSelect:{fontSize:fontSize('sm'),titleHeight:32},
 Tabs:{titleFontSize:fontSize('sm'),titleFontSizeSM:fontSize('xs'),titleFontSizeLG:fontSize('base')},
 Radio:{buttonSolidCheckedBg:'var(--color-primary)',buttonCheckedBg:'var(--color-soft)'}
}};
createRoot(document.getElementById('root')!).render(<ConfigProvider locale={appLocale} theme={theme}><App><AppRouter/></App></ConfigProvider>);
