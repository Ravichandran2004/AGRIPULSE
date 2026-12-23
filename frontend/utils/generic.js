import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { api } from '../services/api';

export function makeGenericPage(apiEndpoint, columnsData, pageName) {
  return function GenericPage() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      api(apiEndpoint)
        .then(res => setData(res?.results || res?.data || res || []))
        .catch(console.error)
        .finally(() => setLoading(false));
    }, []);

    return (
      <AppLayout>
        <div className="card">
          <DataTable columns={columnsData} data={data} loading={loading} />
        </div>
      </AppLayout>
    );
  }
}
