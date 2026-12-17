# 招商蛇口客户营销分析 V2.1.0

使用 React 19、TypeScript、Vite、Tailwind CSS、Ant Design 5 和 ECharts 重写 V2.0.0 当前功能。
规范来源：根目录 `AGENTS.md`（复制自同级 `规范/AGENTS.md`）。

## 运行

需要 Node.js 20.19+（推荐 22）。

```sh
npm install
npm run dev -- --port 5180
```

入口：http://127.0.0.1:5180/#/marketing-analysis

```sh
npm run build
npm test
npm run check:rules
```

## 迁移范围

- 首页／城市群／城市公司：组织搜索、月／年统计、三项指标卡及趋势、单位成本、客户漏斗与渠道构成、同比／环比归因、组织贡献树表、营销转化对比、业态→面积段→组织分布、项目明细与 CSV。
- 项目详情：可搜索的全项目选择、项目信息、营销指标、单位成本、渠道分析及顾问在当前渠道／环节的本期与历史对比、客户户型结构、顾问／自渠明细、顾问转化抽屉。
- 当前多维分析：共用城市／阶段／两级渠道／气泡大小筛选、项目与顾问九宫格、项目列表联动、3／6／12 个月历史轨迹与播放、顾问清单。
- 多维模拟范围：8个项目、每项目5名顾问，共40名；仅保留Mock更新时间所在年及上一年的月度数据（当前2025—2026），按渠道对象合并明细以减少计算量。
- 未迁移：旧版多维分析、营销六力。
- 保留原项目的业务字段与核心计算；公共界面以 React 组件重建，没有引入 Vue 运行时。

## 公共组件

| 组件 | 作用／主要输入 |
|---|---|
| GlobalFilters / OrganizationSelector | 组织搜索与路由联动、统计月份／年份、项目切换 |
| KpiCards / KpiTrend | 三类指标共用，`rows`、`filter`、`grouped`；按所选期间展示单组到访、单套认购及单套签约成本 |
| BaseChart | ECharts 生命周期及容器 ResizeObserver，不随数据更新重建实例 |
| ConversionFunnel | 三环节、选中高亮／再次点击取消、只读模式 |
| ChannelDonut / ChannelLegendTable | 构成图、图例表格悬停联动、平均值行、阶段相关成本与转化率 |
| ConversionAnalysis / ConversionAttribution | 结构／归因切换与同比／环比分析 |
| BusinessTable / BusinessColumns | 项目、顾问、自渠表格；完整结果分页排序、搜索、列设置、导出 |
| ChannelDrawer / AdvisorDrawer | 渠道和顾问分析抽屉 |
| ReceptionMatrix / MatrixPlayback | 项目／顾问九宫格、单对象轨迹回放 |
| DataState / Panel / ComparisonBadge | 加载、错误重试、空态、区块和同环比样式 |

## 接入后端

默认 `VITE_USE_MOCK=true`。复制 `.env.example` 为 `.env.local` 后配置。
后端字段尚未获得真实接口确认，目前是基于旧项目字段的**待确认契约**，不能视为已完成真实联调。
详见 `docs/API.md`。生产请求不自动降级到模拟数据。

## 与原版的规范适配

- 按新 AGENTS.md，表格默认每页 20 条，可切换每页数量；不是原版的 10 条。
- 按用户最新要求，项目详情页与首页、多维分析均采用流式铺满布局，项目详情页不再使用原规范的 1200px 居中限制；左右保留 28px，小于 1280 允许横向滚动。
- 表格统一 Ant Design Table；超 8 列支持列设置和横向查看。当前分页最多展示 100 条。
- 所有金额按 2 位小数显示，数字使用等宽数字排版。
- Mock 数据范围为 2025–2026；2024 年等无数据期间显示缺省／空态。复访率、成交周期和自渠推荐数据仍为模拟值。
- 未复制材料目录、Git 历史、自动发布工作流，未提交或发布到 GitHub。
