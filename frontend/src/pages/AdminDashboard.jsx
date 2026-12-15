import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!stats) return <p>Loading...</p>;

  return (
    <>
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="stat"><h3>{stats.users}</h3><p>Total users</p></div>
        <div className="stat"><h3>{stats.stores}</h3><p>Total stores</p></div>
        <div className="stat"><h3>{stats.ratings}</h3><p>Ratings submitted</p></div>
      </div>
    </>
  );
}
