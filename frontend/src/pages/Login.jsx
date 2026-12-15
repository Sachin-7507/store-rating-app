import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Field from '../components/Field.jsx';

const homeFor = { admin: '/admin', user: '/stores', owner: '/owner' };

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(form.email, form.password);
      navigate(homeFor[user.role]);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Login</h2>
      {error && <div className="alert">{error}</div>}
      <Field label="Email">
        <input name="email" type="email" value={form.email} onChange={change} required />
      </Field>
      <Field label="Password">
        <input name="password" type="password" value={form.password} onChange={change} required />
      </Field>
      <button className="btn">Login</button>
      <p className="muted">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </form>
  );
}
