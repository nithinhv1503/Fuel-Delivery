import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { default as Navigation } from 'lucide-react/dist/esm/icons/navigation';
import { default as CheckCircle } from 'lucide-react/dist/esm/icons/check-circle';
import { default as MapPin } from 'lucide-react/dist/esm/icons/map-pin';
import { default as Zap } from 'lucide-react/dist/esm/icons/zap';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import useStore from '../store/useStore';
import Routing from '../components/Routing';
import L from 'leaflet';

// Fix for default Leaflet marker icon not loading in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function DriverDashboard() {
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const [activeOrders, setActiveOrders] = useState([]);
  const [acceptedOrder, setAcceptedOrder] = useState(null);
  const [completedOrders, setCompletedOrders] = useState([]);

  const driverLocation = { lat: 12.9600, lng: 77.5900 }; // Mock driver location

  useEffect(() => {
    fetchPendingOrders();
    fetchCompletedOrders();
    const interval = setInterval(() => {
      fetchPendingOrders();
      fetchCompletedOrders();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null, null);
    navigate('/');
  };

  const fetchCompletedOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/v1/orders/driver/completed', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompletedOrders(data);
      }
    } catch(e) { console.error(e) }
  };

  const fetchPendingOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/v1/orders/pending', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setActiveOrders(data);
      }
    } catch(e) { console.error(e) }
  };

  const handleAccept = async (order) => {
    try {
      const res = await fetch(`http://localhost:5000/api/v1/orders/${order._id}/accept`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAcceptedOrder(data);
      } else {
        alert('Failed to accept order. It might have been taken by another driver.');
        fetchPendingOrders();
      }
    } catch(e) {
      console.error(e);
    }
  };
  const handleDeliver = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/v1/orders/${acceptedOrder._id}/deliver`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setAcceptedOrder(null);
        fetchPendingOrders();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to complete delivery');
      }
    } catch(e) {
      console.error(e);
      alert('Network error while completing delivery');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Driver Navbar */}
      <nav style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
          <Zap size={28} />
          <h2 style={{ color: '#fff', margin: 0 }}>DriverPortal</h2>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--color-primary)', boxShadow: '0 0 10px var(--color-primary)' }}></span>
            Online
          </div>
          {user && <span style={{ color: 'var(--text-muted)' }}>{user.name}</span>}
          <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem', flex: 1, width: '100%' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Dispatcher Feed</h2>
        </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <h3 style={{ color: 'var(--text-muted)' }}>Incoming Requests</h3>
        
        {activeOrders.length === 0 && !acceptedOrder && (
          <p style={{ color: 'var(--text-muted)' }}>No pending orders right now. Waiting for requests...</p>
        )}

        {!acceptedOrder && activeOrders.map(order => (
          <div key={order._id} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                #{order._id.slice(-6).toUpperCase()} <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', textTransform: 'capitalize' }}>{order.fuelType} • {order.quantity}L</span>
              </h4>
              <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <MapPin size={16} /> {order.address}
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                <span style={{ display: 'block', fontWeight: 'bold', color: 'var(--text-main)' }}>~2.5 km</span>
                <small>away</small>
              </div>
              <button className="btn btn-primary" onClick={() => handleAccept(order)}>
                 Accept <CheckCircle size={18} />
              </button>
            </div>
          </div>
        ))}

      </div>

      {!acceptedOrder ? (
         <div className="glass-panel" style={{ marginTop: '3rem', textAlign: 'center', padding: '3rem' }}>
           <Navigation size={48} color="var(--border-light)" style={{ marginBottom: '1rem' }} />
           <h4 style={{ color: 'var(--text-muted)' }}>Map View Hidden</h4>
           <p style={{ fontSize: '0.9rem', color: 'var(--border-light)' }}>Accept an order to start turn-by-turn navigation.</p>
         </div>
      ) : (
         <div style={{ marginTop: '2rem' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--color-primary)' }}>Enroute to Delivery</h3>
              <button className="btn btn-outline" onClick={() => setAcceptedOrder(null)}>Cancel Route View</button>
           </div>
           <div className="glass-panel-elevated" style={{ height: '400px', padding: 0, overflow: 'hidden' }}>
             <MapContainer center={driverLocation} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                <TileLayer
                  attribution='&copy; Google Maps'
                  url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                />
                <Marker position={driverLocation}>
                  <Popup>Your Location</Popup>
                </Marker>
                <Marker position={acceptedOrder.coordinates}>
                  <Popup>Delivery Site: {acceptedOrder.address}</Popup>
                </Marker>
                <Routing start={driverLocation} end={acceptedOrder.coordinates} />
              </MapContainer>
           </div>
           
           <div className="glass-panel" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
              <div>
                 <h4>Order #{acceptedOrder._id.slice(-6).toUpperCase()}</h4>
                 <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{acceptedOrder.address}</p>
                 <p style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{acceptedOrder.fuelType} • {acceptedOrder.quantity}L</p>
              </div>
              <button className="btn btn-primary" onClick={handleDeliver}>
                 Mark as Delivered
              </button>
           </div>
         </div>
      )}

       {/* Completed Orders Section */}
       <div style={{ marginTop: '4rem' }}>
         <h3 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>Today's Completed Deliveries</h3>
         {completedOrders.length === 0 ? (
           <p style={{ color: 'var(--text-muted)' }}>You haven't completed any deliveries today. They will reset at midnight.</p>
         ) : (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             {completedOrders.map((order) => (
               <div key={order._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)' }}>
                 <div>
                   <h4 style={{ margin: 0 }}>Order #{order._id.slice(-6).toUpperCase()}</h4>
                   <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Delivered at {new Date(order.updatedAt).toLocaleTimeString()}</span>
                   <p style={{ margin: '0.5rem 0 0', color: '#fff' }}>{order.address}</p>
                 </div>
                 <div style={{ textAlign: 'right' }}>
                   <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--color-primary)' }}>{order.fuelType} • {order.quantity}L</p>
                   <p style={{ margin: 0, color: 'var(--text-muted)' }}>₹{order.totalAmount.toFixed(2)}</p>
                 </div>
               </div>
             ))}
           </div>
         )}
       </div>
      </div>
    </div>
  );
}
