import { useState } from 'react';
import { api } from '../api.js';
import { rules } from '../validate.js';
import Field from '../components/Field.jsx';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const problem = rules.password(form.newPassword);
    if (problem) return setError(problem);

    try {
      const data = await api('/auth/password', { method: 'PUT', body: form });
      setMessage(data.message);
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Change password</h2>
      {error && <div className="alert">{error}</div>}
      {message && <div className="alert success">{message}</div>}
      <Field label="Current password">
        <input name="currentPassword" type="password" value={form.currentPassword} onChange={change} required />
      </Field>
      <Field label="New password">
        <input name="newPassword" type="password" value={form.newPassword} onChange={change} required />
      </Field>
      <button className="btn">Update password</button>
    </form>
  );
}
