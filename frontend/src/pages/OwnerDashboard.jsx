import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import DataTable from '../components/DataTable.jsx';
import useSort from '../components/useSort.js';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { sortBy, order, toggle } = useSort('name');

  useEffect(() => {
    api('/owner/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  // list is small, so sorting in the browser is fine here
  const sorted = useMemo(() => {
    if (!data) return [];
    const list = [...data.raters];
    list.sort((a, b) => {
      const x = a[sortBy];
      const y = b[sortBy];
      const result = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
      return order === 'asc' ? result : -result;
    });
    return list;
  }, [data, sortBy, order]);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <p>Loading...</p>;
  if (!data.store) return <p>No store is assigned to your account yet. Please contact the administrator.</p>;

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true },
    { key: 'ratedAt', label: 'Date', sortable: true, render: (r) => new Date(r.ratedAt).toLocaleDateString() },
  ];

  return (
    <>
      <h2>{data.store.name}</h2>
      <p className="muted">{data.store.address}</p>
      <div className="stats">
        <div className="stat"><h3>{data.average ?? '-'}</h3><p>Average rating</p></div>
        <div className="stat"><h3>{data.raters.length}</h3><p>Total ratings</p></div>
      </div>
      <h3>Users who rated your store</h3>
      <DataTable columns={columns} rows={sorted} sortBy={sortBy} order={order} onSort={toggle} empty="No ratings yet" />
    </>
  );
}
