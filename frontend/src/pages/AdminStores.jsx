import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { validate } from '../validate.js';
import DataTable from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';
import useSort from '../components/useSort.js';

const emptyForm = { name: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const { sortBy, order, toggle } = useSort('name');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const load = () =>
    api('/admin/stores', { params: { ...filters, sortBy, order } })
      .then(setStores)
      .catch((e) => setMessage(e.message));

  useEffect(() => {
    load();
  }, [filters, sortBy, order]);

  const openForm = async () => {
    if (!showForm) setOwners(await api('/admin/owners').catch(() => []));
    setShowForm(!showForm);
  };

  const onFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const onForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addStore = async (e) => {
    e.preventDefault();
    setMessage('');
    const found = validate(form, ['name', 'email', 'address']);
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await api('/admin/stores', { method: 'POST', body: { ...form, ownerId: form.ownerId || null } });
      setForm(emptyForm);
      setShowForm(false);
      setMessage('Store added');
      load();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (r) => r.rating ?? 'No ratings' },
  ];

  return (
    <>
      <div className="row between">
        <h2>Stores</h2>
        <button className="btn" onClick={openForm}>{showForm ? 'Cancel' : 'Add store'}</button>
      </div>

      {message && <div className="alert">{message}</div>}

      {showForm && (
        <form className="card" onSubmit={addStore} noValidate>
          <div className="grid">
            <Field label="Store name" error={errors.name}>
              <input name="name" value={form.name} onChange={onForm} />
            </Field>
            <Field label="Store email" error={errors.email}>
              <input name="email" value={form.email} onChange={onForm} />
            </Field>
            <Field label="Owner (optional)">
              <select name="ownerId" value={form.ownerId} onChange={onForm}>
                <option value="">No owner</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Address" error={errors.address}>
            <textarea name="address" rows="2" value={form.address} onChange={onForm} />
          </Field>
          <button className="btn">Save store</button>
        </form>
      )}

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={onFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={onFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={onFilter} />
      </div>

      <DataTable columns={columns} rows={stores} sortBy={sortBy} order={order} onSort={toggle} />
    </>
  );
}
