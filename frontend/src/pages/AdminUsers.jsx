import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { validate } from '../validate.js';
import DataTable from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';
import useSort from '../components/useSort.js';

const emptyForm = { name: '', email: '', address: '', password: '', role: 'user' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const { sortBy, order, toggle } = useSort('name');
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const load = () =>
    api('/admin/users', { params: { ...filters, sortBy, order } })
      .then(setUsers)
      .catch((e) => setMessage(e.message));

  useEffect(() => {
    load();
  }, [filters, sortBy, order]);

  const onFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const onForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openDetails = async (row) => {
    try {
      setSelected(await api(`/admin/users/${row.id}`));
    } catch (e) {
      setMessage(e.message);
    }
  };

  const addUser = async (e) => {
    e.preventDefault();
    setMessage('');
    const found = validate(form, ['name', 'email', 'address', 'password']);
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await api('/admin/users', { method: 'POST', body: form });
      setForm(emptyForm);
      setShowForm(false);
      setMessage('User added');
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
    { key: 'role', label: 'Role', sortable: true },
  ];

  return (
    <>
      <div className="row between">
        <h2>Users</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add user'}
        </button>
      </div>

      {message && <div className="alert">{message}</div>}

      {showForm && (
        <form className="card" onSubmit={addUser} noValidate>
          <div className="grid">
            <Field label="Name" error={errors.name}>
              <input name="name" value={form.name} onChange={onForm} />
            </Field>
            <Field label="Email" error={errors.email}>
              <input name="email" value={form.email} onChange={onForm} />
            </Field>
            <Field label="Password" error={errors.password}>
              <input name="password" type="password" value={form.password} onChange={onForm} />
            </Field>
            <Field label="Role">
              <select name="role" value={form.role} onChange={onForm}>
                <option value="user">Normal user</option>
                <option value="owner">Store owner</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
          </div>
          <Field label="Address" error={errors.address}>
            <textarea name="address" rows="2" value={form.address} onChange={onForm} />
          </Field>
          <button className="btn">Save user</button>
        </form>
      )}

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={onFilter} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={onFilter} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={onFilter} />
        <select name="role" value={filters.role} onChange={onFilter}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">Normal user</option>
          <option value="owner">Store owner</option>
        </select>
      </div>

      <DataTable columns={columns} rows={users} sortBy={sortBy} order={order} onSort={toggle} onRowClick={openDetails} />

      {selected && (
        <div className="card">
          <div className="row between">
            <h3>User details</h3>
            <button className="link-btn" onClick={() => setSelected(null)}>Close</button>
          </div>
          <p><b>Name:</b> {selected.name}</p>
          <p><b>Email:</b> {selected.email}</p>
          <p><b>Address:</b> {selected.address}</p>
          <p><b>Role:</b> {selected.role}</p>
          {selected.role === 'owner' && <p><b>Store rating:</b> {selected.rating ?? 'No ratings yet'}</p>}
        </div>
      )}
    </>
  );
}
