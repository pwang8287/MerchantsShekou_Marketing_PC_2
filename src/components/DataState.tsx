import { Button, Empty, Result, Spin } from 'antd';
import type { ReactNode } from 'react';
interface DataStateProps { loading?:boolean; error?:string; empty?:boolean; retry?:()=>void;children:ReactNode; }
export function DataState({loading,error,empty,retry,children}:DataStateProps) {
 if(loading)return <div className="full-state"><Spin tip="加载中" size="large"><div className="p-6"/></Spin></div>;
 if(error)return <Result status="warning" title="数据加载失败" subTitle={error} extra={<Button onClick={retry}>重试</Button>}/>;
 if(empty)return <div className="full-state"><Empty description="暂无数据"/></div>;
 return <>{children}</>;
}
