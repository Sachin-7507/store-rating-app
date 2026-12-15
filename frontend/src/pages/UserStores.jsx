import { useEffect, useState } from 'react';
import { api } from '../api.js';
import DataTable from '../components/DataTable.jsx';
import useSort from '../components/useSort.js';

function RatingPicker({ store, onSaved }) {
  const [value, setValue] = useState(store.myRating || '');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!value) return;
    setBusy(true);
    try {
      await api(`/stores/${store.id}/rating`, { method: 'POST', body: { rating: Number(value) } });
      onSaved();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="row">
      <select value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="">Rate</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <button className="btn small" disabled={busy || !value || Number(value) === store.myRating} onClick={save}>
        {store.myRating ? 'Modify' : 'Submit'}
      </button>
    </div>
  );
}

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const { sortBy, order, toggle } = useSort('name');
  const [error, setError] = useState('');

  const load = () =>
    api('/stores', { params: { ...filters, sortBy, order } })
      .then(setStores)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [filters, sortBy, order]);

  const columns = [
    { key: 'name', label: 'Store', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'overall', label: 'Overall rating', sortable: true, render: (r) => r.overall ?? 'No ratings' },
    { key: 'myRating', label: 'Your rating', sortable: true, render: (r) => r.myRating ?? 'Not rated' },
    // key changes when the rating changes so the picker resets with fresh data
    { key: 'action', label: 'Rate this store', render: (r) => <RatingPicker key={`${r.id}-${r.myRating}`} store={r} onSaved={load} /> },
  ];

  return (
    <>
      <h2>All stores</h2>
      {error && <div className="alert">{error}</div>}
      <div className="filters">
        <input placeholder="Search by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
      </div>
      <DataTable columns={columns} rows={stores} sortBy={sortBy} order={order} onSort={toggle} />
    </>
  );
}
