import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStores from './pages/UserStores.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import ChangePassword from './pages/ChangePassword.jsx';

const homeFor = { admin: '/admin', user: '/stores', owner: '/owner' };

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor[user.role]} replace />;
  return children;
}

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor[user.role] : '/login'} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/admin" element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />
          <Route path="/admin/users" element={<Protected roles={['admin']}><AdminUsers /></Protected>} />
          <Route path="/admin/stores" element={<Protected roles={['admin']}><AdminStores /></Protected>} />

          <Route path="/stores" element={<Protected roles={['user']}><UserStores /></Protected>} />
          <Route path="/owner" element={<Protected roles={['owner']}><OwnerDashboard /></Protected>} />

          <Route path="/password" element={<Protected><ChangePassword /></Protected>} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </>
  );
}
