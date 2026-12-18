import type { KpiKey, Summary } from '../types';
export const kpiDefinitions: Record<KpiKey, { label: string; unit: string; formula: string }> = {
  fee: { label: '销售费用', unit: '万元', formula: '所选期间销售费用合计，不含空置房管理费。' },
  visitPeople: {
    label: '到访人数',
    unit: '人',
    formula:
      '使用独立模拟的到访人数字段，不将到访组数直接改标为人数；跨项目、渠道和月份可能重复，不代表全局去重客户数。',
  },
  subscriptionUnits: {
    label: '认购套数',
    unit: '套',
    formula: '使用认购房源套数字段，不将认购客户组数直接改标为套数；按当前时间范围汇总。',
  },
  amount: {
    label: '签约金额',
    unit: '万元',
    formula: '签约金额按所选期间的项目、渠道事实加总；各子项金额之和等于当前层金额。',
  },
  contracts: {
    label: '签约套数',
    unit: '套',
    formula: '签约套数按所选期间的项目、渠道事实加总；套均签约金额 = 签约金额 / 签约套数。',
  },
  collection: {
    label: '回款金额',
    unit: '万元',
    formula:
      '回款金额按所选期间的回款字段加总；签约回款比 = 同期回款金额 / 同期签约金额，不等同逐合同回款率。',
  },
  completion: {
    label: '销售目标完成率',
    unit: '%',
    formula:
      '当前层完成率 = 实际签约金额合计 / 销售目标金额合计 × 100%；子项完成率不直接相加或取平均。',
  },
};
export function kpiValue(s: Summary, key: KpiKey): number | null {
  return key === 'completion' ? (s.target ? (s.amount / s.target) * 100 : null) : s[key];
}
