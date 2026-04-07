import { useState, useEffect } from 'react';
import { default as CheckCircle } from 'lucide-react/dist/esm/icons/check-circle';
import { default as Clock } from 'lucide-react/dist/esm/icons/clock';
import { default as Truck } from 'lucide-react/dist/esm/icons/truck';
import { default as Package } from 'lucide-react/dist/esm/icons/package';

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch('http://localhost:5000/api/v1/orders/mine', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
       fetchOrders();
    }, 5000); // Polling every 5 seconds for status updates
    return () => clearInterval(interval);
  }, []);

  const activeOrder = orders.find(o => o.status !== 'Delivered');
  const pastOrders = orders.filter(o => o.status === 'Delivered');

  const getStatusStep = (status) => {
    switch (status) {
      case 'Pending': return 1;
      case 'Accepted': return 2;
      case 'Delivered': return 3;
      default: return 0;
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Active Order Section */}
      <section>
        <h2 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>Active Tracking</h2>
        {activeOrder ? (
          <div className="glass-panel-elevated" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Order #{activeOrder._id.slice(-6).toUpperCase()}</h3>
                <p style={{ color: 'var(--text-muted)' }}>{activeOrder.address}</p>
                <div style={{ marginTop: '0.5rem', display: 'inline-block', padding: '0.2rem 0.8rem', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--color-primary)', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'capitalize' }}>
                  {activeOrder.fuelType} • {activeOrder.quantity}L
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{activeOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ position: 'relative', marginTop: '3rem', marginBottom: '2rem' }}>
              <div style={{ position: 'absolute', top: '16px', left: '10%', right: '10%', height: '4px', background: 'var(--border-light)', zIndex: 0 }}></div>
              <div style={{ position: 'absolute', top: '16px', left: '10%', width: `${(getStatusStep(activeOrder.status) - 1) * 50}%`, height: '4px', background: 'var(--color-primary)', zIndex: 1, transition: 'width 0.5s ease' }}></div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem', width: '30%' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: getStatusStep(activeOrder.status) >= 1 ? 'var(--color-primary)' : 'var(--bg-surface)', color: getStatusStep(activeOrder.status) >= 1 ? '#000' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--color-primary)', transition: 'all 0.3s' }}>
                    <Clock size={20} />
                  </div>
                  <span style={{ fontSize: '0.85rem', color: getStatusStep(activeOrder.status) >= 1 ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: getStatusStep(activeOrder.status) >= 1 ? 'bold' : 'normal', textAlign: 'center' }}>Pending</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem', width: '30%' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: getStatusStep(activeOrder.status) >= 2 ? 'var(--color-primary)' : 'var(--bg-surface)', color: getStatusStep(activeOrder.status) >= 2 ? '#000' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${getStatusStep(activeOrder.status) >= 2 ? 'var(--color-primary)' : 'var(--border-light)'}`, transition: 'all 0.3s' }}>
                    <Package size={20} />
                  </div>
                  <span style={{ fontSize: '0.85rem', color: getStatusStep(activeOrder.status) >= 2 ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: getStatusStep(activeOrder.status) >= 2 ? 'bold' : 'normal', textAlign: 'center' }}>Accepted</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.8rem', width: '30%' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: getStatusStep(activeOrder.status) >= 3 ? '#00e676' : 'var(--bg-surface)', color: getStatusStep(activeOrder.status) >= 3 ? '#000' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${getStatusStep(activeOrder.status) >= 3 ? '#00e676' : 'var(--border-light)'}`, transition: 'all 0.3s' }}>
                    <CheckCircle size={20} />
                  </div>
                  <span style={{ fontSize: '0.85rem', color: getStatusStep(activeOrder.status) >= 3 ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: getStatusStep(activeOrder.status) >= 3 ? 'bold' : 'normal', textAlign: 'center' }}>Delivered</span>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <p style={{ color: 'var(--text-muted)' }}>
                {activeOrder.status === 'Pending' && "Waiting for a driver to accept..."}
                {activeOrder.status === 'Accepted' && "Driver received the order and will deliver shortly."}
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--border-light)' }}>
             <p>{loading ? 'Loading...' : 'No active orders at the moment.'}</p>
          </div>
        )}
      </section>

      {/* Completed Orders Section */}
      <section>
        <h2 style={{ color: 'var(--text-main)', marginBottom: '1.5rem' }}>Completed Orders</h2>
        {pastOrders.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pastOrders.map(order => (
              <div key={order._id} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem' }}>
                <div>
                  <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    #{order._id.slice(-6).toUpperCase()} 
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'rgba(0, 230, 118, 0.1)', color: '#00e676', borderRadius: '4px' }}>Delivered</span>
                  </h4>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    {new Date(order.createdAt).toLocaleDateString()} • {order.fuelType.toUpperCase()} • {order.quantity}L
                  </div>
                </div>
                <div style={{ fontWeight: 'bold' }}>
                  ₹{order.totalAmount.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel" style={{ textAlign: 'center', color: 'var(--border-light)' }}>
             <p>{loading ? 'Loading...' : 'You have no completed orders yet.'}</p>
          </div>
        )}
      </section>
      
    </div>
  );
}
