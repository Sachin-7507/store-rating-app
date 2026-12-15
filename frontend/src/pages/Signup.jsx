import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { validate } from '../validate.js';
import Field from '../components/Field.jsx';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    const found = validate(form, ['name', 'email', 'address', 'password']);
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      await api('/auth/signup', { method: 'POST', body: form });
      navigate('/login');
    } catch (err) {
      setErrors(err.errors || {});
      setServerError(err.message);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit} noValidate>
      <h2>Create account</h2>
      {serverError && <div className="alert">{serverError}</div>}
      <Field label="Full name" error={errors.name}>
        <input name="name" value={form.name} onChange={change} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input name="email" type="email" value={form.email} onChange={change} />
      </Field>
      <Field label="Address" error={errors.address}>
        <textarea name="address" rows="3" value={form.address} onChange={change} />
      </Field>
      <Field label="Password" error={errors.password}>
        <input name="password" type="password" value={form.password} onChange={change} />
      </Field>
      <button className="btn">Sign up</button>
      <p className="muted">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </form>
  );
}
