# 接口接入清单（待后端确认）

本项目没有收到真实 OpenAPI 或后端字段确认。以下是迁移旧版字段后形成的暂定结构，联调前需双方确认粒度、去重、权限、目标口径及时间范围。

## 数据入口

| 位置 | 请求／用途 |
|---|---|
| src/api/dashboard.ts | GET `/marketing/dashboard`，返回 `ApiResponse<MarketingPerformanceMetric[]>`，供指标、渠道、图表计算 |
| src/api/table.ts | POST `/marketing/project/list`、`/marketing/advisor/list`、`/marketing/self/list`，参数 `TableQuery`，返回 `{items,total}` |
| src/stores/dashboard.ts | 加载状态、错误与重试、统计筛选 |
| src/hooks/useBusinessTable.ts | 翻页／筛选／排序请求及过期请求结果丢弃 |
| src/types/index.ts、src/api/table.ts | 事实、汇总、表格查询和响应类型 |
| src/mocks/projectCatalog.ts、organizationTree.json、projectBasicInfo.ts | 项目、组织和基础资料仍为本地目录，正式接入须增加相应基础资料 API |

## 事实数据

`MarketingPerformanceMetric` 保留旧版 camelCase：`id`、`organization`、`region`、`city`、`project`、`period`、`channel`、`channelObject`、`channelObjectId`、`channelDetail`、`channelDetailId`、`customer`、`property`、`area`，以及 `visits`、`visitPeople`、`subscriptions`、`subscriptionUnits`、`subscriptionTargetUnits`、`contracts`、`amount`、`target`、`collection`、`fee`；顾问增加 `advisorId`、`advisor`。

金额／费用：万元；到访人数：人；到访组数：组；认购／签约：套。接口应明确人员是否跨项目重复计数。
当前月度事实按旧版确定性算法拆分日数据。生产需后端提供准确日期事实或汇总，替换 `dateFacts.ts`，不应继续把模拟拆分当真实日数据。

## 表格查询

`kind,filter,search,stage,page,pageSize,sortField,sortOrder,projects`。`sortOrder` 为 `ascend/descend`。
真实后端必须对完整匹配数据排序再分页；Mock 服务位于 `src/mocks/tableService.ts`，采用同样顺序，不在当前页排序。
`BusinessRow` 类型包含项目汇总及顾问／推荐指标，目前复用旧计算结构，后端不宜返回其中冗余的 `records` 明细；正式契约建议明确各资源的独立 DTO，双方确认后同步类型。

## 后续开发

1. 确认后端字段和统计粒度，补齐组织树、项目档案、开盘阶段、顾问归属基础 API。
2. 按权限在服务端过滤组织与项目；前端选择框不构成权限边界。
3. 把费用、目标、复访人数、成交周期、自渠推荐等模拟计算替换成后端实值。
4. 大量历史事实应改成图表聚合接口，避免一次下载全部；九宫格历史可按选中对象请求。
5. 导出当前通过列表接口获取全量，正式环境应使用独立导出任务／下载接口，避免超大响应。
6. 配置鉴权和错误码后，在 API 层统一处理；不要在组件内增加请求或静默回退 Mock。

## 组织贡献明细（待确认）

- POST `/marketing/contribution/list`，查询为 `{filter,metric,sortField,sortOrder}`，返回 `{total,nodes}`；每个节点保留 `id,name,value,share,channels,children?`。
- 数量、占比及渠道列的排序由查询层对完整结果的每一层兄弟节点分别执行，不改变父子归属。首列不可排序；抽屉保留展开状态。该接口为前端暂定契约，尚未后端确认。
- Mock 服务为 `src/mocks/contributionService.ts`，真实模式通过 `src/api/contribution.ts` 请求；失败显示重试，不回退模拟数据。

## 项目渠道顾问对比（复用当前事实，待后端确认）

- 项目渠道抽屉复用已加载的MarketingPerformanceMetric事实，以当前project、channel、日期范围和环节字段（visitPeople／subscriptionUnits／contracts）聚合顾问。
- 当前Mock先截取日期／渠道事实，再沿用顾问清单splitAdvisorRecords分配，顾问加总与项目渠道总量一致；项目序列基于完整目录排序，跨月／渠道切换不重新编号。
- 若事实已有advisorId／advisor则直接聚合，不再次模拟拆分；后端接入仍需确认顾问归属、接待去重与历史可比口径，沿用现有camelCase字段，未新增已确认接口。

## 多维筛选显示范围

- 城市级别、城市、项目阶段为显示过滤：不缩小坐标／分位／气泡大小的计算样本。组织与时间仍界定分析范围，渠道条件使用原channel／channelObject字段改变统计口径。
- 项目列表及顾问清单继续反映显示范围。列表请求projects未传表示不额外限定项目；显式空数组表示没有匹配项目，Mock服务按此返回空结果，正式后端需同步该约定。
