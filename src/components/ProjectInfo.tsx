import { Panel } from './Panel';
import { projectBasicInfo } from '../mocks/projectBasicInfo';
import { fmt } from '../utils/metrics';
export function ProjectInfo({project}:{project:string}){
 const info=projectBasicInfo[project];if(!info)return <Panel title="项目信息"><p className="muted">暂无项目信息</p></Panel>;
 return <Panel title="项目信息"><ul className="info-list p-0"><li><span>项目名称：</span><strong>{info.name}</strong></li><li className="project-info-ownership"><div><span>我方股比：</span>{fmt(info.equityRatio,2)}%</div><div><span>并表类型：</span>{info.consolidation}</div></li><li><span>总地价：</span>{fmt(info.landPrice,2)} 亿元</li><li><span>权益地价：</span>{fmt(info.equityLandPrice,2)} 亿元</li><li><span>可售单方地价：</span>{fmt(info.saleableLandPrice,2)} 元/㎡</li><li><span>回款地价覆盖率：</span>{fmt(info.collectionLandCoverage,2)}%</li><li><span>开盘时间：</span>实际 {info.openingActual||'-'}，计划 {info.openingPlanned}</li><li><span>竣备时间：</span>实际 {info.completionActual||'-'}，计划 {info.completionPlanned}</li></ul></Panel>;
}
