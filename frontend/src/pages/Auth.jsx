import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer' });
  const setUser = useStore((state) => state.setUser);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/register';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setUser(data, data.role);
        localStorage.setItem('token', data.token);
        alert('Authentication successful!');
        navigate(data.role === 'driver' ? '/driver' : '/order');
      } else {
        alert(data.message || 'Authentication failed');
      }
    } catch (err) {
      alert('Unable to reach server. Please start the backend.');
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '4rem auto', padding: '2rem' }} className="glass-panel-elevated">
      <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--color-primary)' }}>
        {isLogin ? 'Welcome Back' : 'Create Account'}
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {!isLogin && (
          <div>
            <label className="label">Full Name</label>
            <input required type="text" className="input-base" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
        )}
        
        <div>
          <label className="label">Email Address</label>
          <input required type="email" className="input-base" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
        
        <div>
          <label className="label">Password</label>
          <input required type="password" className="input-base" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
        </div>

        {!isLogin && (
          <div>
            <label className="label">Register As</label>
            <select className="input-base" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
              <option value="customer">Customer (Order Fuel)</option>
              <option value="driver">Driver (Deliver Fuel)</option>
            </select>
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          {isLogin ? 'Login' : 'Signup'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <span style={{ color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setIsLogin(!isLogin)}>
           {isLogin ? 'Sign up' : 'Login'}
        </span>
      </p>
    </div>
  );
}
