import { lazy,Suspense,useEffect,useRef } from 'react';
import { HashRouter,Routes,Route,NavLink,Navigate,useLocation } from 'react-router-dom';
import { DashboardOutlined } from '@ant-design/icons';
import { GlobalFilters } from '../components/GlobalFilters';
import { DataState } from '../components/DataState';
import { useDashboardStore } from '../stores/dashboard';
const MarketingPage=lazy(()=>import('../pages/MarketingPage'));
const ProjectPage=lazy(()=>import('../pages/ProjectPage'));
const MultiAnalysisPage=lazy(()=>import('../pages/MultiAnalysisPage'));
function AppLayout(){
 const location=useLocation(),scroll=useRef<HTMLElement>(null);
 useEffect(()=>{scroll.current?.scrollTo(0,0);},[location.pathname]);
 const {load,status,error,updatedAt}=useDashboardStore();useEffect(()=>{void load();},[load]);
 return <div className="app-shell"><header className="app-header"><div className="brand"><span className="brand-logo"><DashboardOutlined/></span>营销力分析</div>
 <nav className="flex gap-4"><NavLink to="/marketing-analysis" className={({isActive})=>`nav-link ${isActive?'active':''}`}>首页</NavLink><NavLink to="/multi-analysis" className={({isActive})=>`nav-link ${isActive?'active':''}`}>多维分析</NavLink></nav>
 <div className="flex-1"/><div className="header-updated"><span className="caption">数据更新时间</span><span className="text-brand bg-canvas rounded px-3 py-1 numeric text-xs">{updatedAt.split(' ')[0]||'-'}</span></div></header>
 <GlobalFilters/><main ref={scroll} className="app-scroll"><DataState loading={status==='loading'} error={error} retry={load}><Suspense fallback={<DataState loading><span/></DataState>}><Routes>
 <Route path="/marketing-analysis" element={<MarketingPage/>}/><Route path="/marketing-analysis/city/:organization" element={<MarketingPage/>}/><Route path="/marketing-analysis/project/:project" element={<ProjectPage/>}/><Route path="/multi-analysis" element={<MultiAnalysisPage/>}/><Route path="*" element={<Navigate to="/marketing-analysis" replace/>}/>
 </Routes></Suspense></DataState></main></div>;
}
export function AppRouter(){return <HashRouter><AppLayout/></HashRouter>;}
