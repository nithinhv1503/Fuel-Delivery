import { Outlet, Link, useNavigate } from 'react-router-dom';
import { default as FuelIcon } from 'lucide-react/dist/esm/icons/zap'; // zap icon as fuel bolt
import useStore from '../store/useStore';

export default function CustomerLayout() {
  const { user, setUser } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null, null);
    navigate('/');
  };

  return (
    <div className="customer-layout">
      <nav style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
          <FuelIcon size={28} />
          <h2 style={{ color: '#fff', margin: 0 }}>FuelDrop</h2>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <Link to="/" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Home</Link>
          {(!user || user.role === 'customer') && (
            <>
              <Link to="/order" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Order Now</Link>
              {user && <Link to="/dashboard" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Tracking</Link>}
            </>
          )}
          {user && user.role === 'driver' && (
             <Link to="/driver" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 'bold' }}>To Driver Dashboard</Link>
          )}
        </div>
        <div>
           {user ? (
             <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
               <span style={{ color: 'var(--text-muted)' }}>Hi, {user.name}</span>
               <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }} onClick={handleLogout}>Logout</button>
             </div>
           ) : (
             <Link to="/auth" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Login</Link>
           )}
        </div>
      </nav>
      <main style={{ padding: '2rem' }}>
        <Outlet />
      </main>
    </div>
  );
}
