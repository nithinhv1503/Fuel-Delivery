import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import useStore from './store/useStore';
import CustomerLayout from './layouts/CustomerLayout';
import Home from './pages/Home';
import Order from './pages/Order';
import DriverDashboard from './pages/DriverDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import Auth from './pages/Auth';

function App() {
  const setUser = useStore((state) => state.setUser);

  useEffect(() => {
    const hydrateUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await fetch('http://localhost:5000/api/v1/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data, data.role);
          } else {
            localStorage.removeItem('token');
          }
        } catch (e) {
          console.error("Failed to re-authenticate session", e);
        }
      }
    };
    hydrateUser();
  }, [setUser]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="order" element={<Order />} />
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="auth" element={<Auth />} />
        </Route>
        <Route path="/driver" element={<DriverDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
