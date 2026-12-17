import type { ReactNode } from 'react';
interface PanelProps { title?:string; subtitle?:string; extra?:ReactNode; children:ReactNode; className?:string; }
export function Panel({title,subtitle,extra,children,className=''}:PanelProps) { return <section className={`panel ${className}`}>
 {(title||extra)&&<div className="panel-heading"><div><h2>{title}</h2>{subtitle&&<p className="panel-subtitle">{subtitle}</p>}</div>{extra}</div>}{children}</section>; }
