import tree from './organizationTree.json';
export const metadata = {
  source: '本地模拟数据',
  basis: '客户按项目、渠道、客户类型去重；跨项目可能重复',
  updatedAt: '2026-10-30 09:30',
  period: '2025-01 至 2026-12',
};
const originalProjects = [
  {
    name: '上海·招商时代乐章',
    region: '华东区域',
    city: '上海',
    organization: '上海公司',
    factor: 1.18,
  },
  {
    name: '上海·招商苏河玺',
    region: '华东区域',
    city: '上海',
    organization: '上海公司',
    factor: 1.32,
  },
  {
    name: '杭州·招商闻博花城',
    region: '华东区域',
    city: '杭州',
    organization: '杭州公司',
    factor: 0.96,
  },
  {
    name: '南京·招商江心印',
    region: '华东区域',
    city: '南京',
    organization: '南京公司',
    factor: 0.89,
  },
  {
    name: '深圳·招商玺家园',
    region: '华南区域',
    city: '深圳',
    organization: '深圳公司',
    factor: 1.42,
  },
  {
    name: '广州·招商臻园',
    region: '华南区域',
    city: '广州',
    organization: '广州公司',
    factor: 1.05,
  },
  {
    name: '成都·招商未来公园',
    region: '西南区域',
    city: '成都',
    organization: '成都公司',
    factor: 0.76,
  },
  {
    name: '重庆·招商渝天府',
    region: '西南区域',
    city: '重庆',
    organization: '重庆公司',
    factor: 0.68,
  },
];

// 补充项目仅用于演示，组织归属以全局筛选树为准。
const additionalNames: Record<string,string> = {
  佛山公司:'澜岸', 东莞公司:'松湖雅苑', 珠海公司:'海悦湾', 惠州公司:'云麓',
  中山公司:'锦庭', 江门公司:'滨江府', 北京公司:'望京云境', 天津公司:'海河序',
  青岛公司:'海屿', 济南公司:'泉城里', 苏州公司:'湖畔雅集', 宁波公司:'江湾里',
  武汉公司:'江城璟园', 长沙公司:'湘江悦府', 郑州公司:'中原和院', 合肥公司:'庐州云庭',
  西安公司:'长安锦里', 昆明公司:'春城湖岸', 海南公司:'椰海湾', 深圳前海:'前海新岸',
  产园华南:'南湾科创园', 产园华东:'东岸智造园',
};
const regions:Record<string,string> = {
  南部城市群:'华南区域', 北部城市群:'华北区域', 东部城市群:'华东区域',
  中部城市群:'华中区域', 西部城市群:'西南区域', 自贸投资:'华南区域',
};
const existing = new Set(originalProjects.map(project=>project.organization));
const additional = tree.children.flatMap(group=>group.children
  .filter(organization=>!existing.has(organization))
  .map((organization,index)=>{
    const city = organization.replace(/公司$/,'');
    const region = regions[group.name] ?? (organization==='产园华东'?'华东区域':'华南区域');
    const name = city+'·招商'+(additionalNames[organization] ?? '新城');
    return {name,city,region,organization,factor:0.78+index*0.09};
  }));
export const projects = [...originalProjects,...additional];
