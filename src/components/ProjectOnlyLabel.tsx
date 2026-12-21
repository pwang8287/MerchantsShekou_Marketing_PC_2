import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

export function ProjectOnlyLabel({ label }: { label: string }) {
  return <span className="inline-flex items-center gap-1">
    {label}
    <Tooltip title="仅项目分析适用" trigger={['hover', 'focus']}>
      <ExclamationCircleOutlined tabIndex={0} aria-label="仅项目分析适用" />
    </Tooltip>
  </span>;
}
