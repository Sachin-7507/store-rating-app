import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <span className="brand">StoreRatings</span>
      <nav>
        {user?.role === 'admin' && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/stores">Stores</Link>
          </>
        )}
        {user?.role === 'user' && <Link to="/stores">Stores</Link>}
        {user?.role === 'owner' && <Link to="/owner">My Store</Link>}
        {user && <Link to="/password">Change password</Link>}
        {user ? (
          <button className="link-btn" onClick={handleLogout}>Logout ({user.name.split(' ')[0]})</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
