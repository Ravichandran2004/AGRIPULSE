import { makeGenericPage } from '../utils/generic';
const columns = [
  { label: 'Timestamp', render: r => new Date(r.created_at || r.timestamp).toLocaleString() },
  { label: 'Action', key: 'action' },
  { label: 'User', render: r => r.user?.email || '-' },
  { label: 'Details', render: r => JSON.stringify(r.changes || {}).substring(0, 50) }
];
export default makeGenericPage('/audit-logs/', columns, 'Audit Logs');
