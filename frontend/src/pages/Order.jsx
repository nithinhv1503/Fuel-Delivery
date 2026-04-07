import { useState, useRef, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import L from 'leaflet';

// Fix for default Leaflet marker icon not loading in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
  const markerRef = useRef(null);
  
  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          setPosition(marker.getLatLng());
        }
      },
    }),
    [setPosition]
  );

  return position === null ? null : (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}>
      <Popup>Delivery Location: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}</Popup>
    </Marker>
  );
}

export default function Order() {
  const { cart, updateCart } = useStore();
  const [position, setPosition] = useState(cart.coordinates || { lat: 12.9716, lng: 77.5946 }); // Default: Bangalore
  const [step, setStep] = useState(1);
  const [activeOrder, setActiveOrder] = useState(null);
  const navigate = useNavigate();

  // Sync internal position state to global cart
  useEffect(() => {
    updateCart({ coordinates: position });
  }, [position, updateCart]);

  const fuelTypes = [
    { id: 'petrol', name: 'Petrol (Gasoline)', price: 102.5 },
    { id: 'diesel', name: 'Diesel', price: 89.2 },
  ];

  const handleNext = () => {
    if (step === 1 && !cart.fuelType) return alert("Select a fuel type");
    if (step === 1 && cart.quantity < 5) return alert("Minimum 5 Liters required");
    setStep(step + 1);
  };

  const handleOrder = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Please login to place an order');
      if (!cart.address || cart.address.trim() === '') return alert('Please enter a detailed address or delivery notes.');
      
      const res = await fetch('http://localhost:5000/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cart)
      });
      
      const data = await res.json();
      if (res.ok) {
        navigate('/dashboard');
      } else {
        alert(data.message || 'Error placing order');
      }
    } catch (err) {
      console.error(err);
      alert('Network Error');
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
      {/* Left Column: Form */}
      <div className="glass-panel" style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column' }}>
        {step < 3 && (
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>
            {step === 1 ? '1. Select Fuel' : '2. Set Location'}
          </h2>
        )}

        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
            <div>
              <label className="label">Fuel Type</label>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {fuelTypes.map((fuel) => (
                  <button
                    key={fuel.id}
                    className={`btn ${cart.fuelType === fuel.id ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                    onClick={() => updateCart({ fuelType: fuel.id, pricePerLiter: fuel.price })}
                  >
                    {fuel.name}<br/>
                    <small>₹{fuel.price}/L</small>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Quantity (Liters)</label>
              <input 
                type="number" 
                className="input-base" 
                min="5" 
                value={cart.quantity}
                onChange={(e) => updateCart({ quantity: Number(e.target.value) })}
              />
            </div>
            
            <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
               <p style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                 <span>Estimated Subtotal:</span> 
                 <span style={{ fontWeight: 'bold' }}>₹{ (cart.quantity * cart.pricePerLiter).toFixed(2) }</span>
               </p>
               <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleNext}>Next: Location</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
            <p style={{ color: 'var(--text-muted)' }}>Drag the pin or click on the map to set exact delivery spot.</p>
            <div>
              <label className="label">Detailed Address / Notes</label>
              <textarea 
                className="input-base" 
                rows="3" 
                value={cart.address}
                onChange={(e) => updateCart({ address: e.target.value })}
                placeholder="E.g., Parked near gate 3, Silver Toyota SUV..."
              />
            </div>
            
            <div style={{ marginTop: 'auto', paddingTop: '2rem', display: 'flex', gap: '1rem' }}>
               <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)}>Back</button>
               <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleOrder}>Confirm Order</button>
            </div>
          </div>
        )}


      </div>

      {/* Right Column: Map */}
      <div className="glass-panel-elevated" style={{ flex: '2', minWidth: '400px', height: '500px', padding: 0, overflow: 'hidden' }}>
         <MapContainer center={position} zoom={13} scrollWheelZoom={true} style={{ height: '100%', width: '100%', zIndex: 1 }}>
            <TileLayer
              attribution='&copy; Google Maps'
              url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
            />
               <LocationMarker position={position} setPosition={setPosition} />
            
          </MapContainer>
      </div>

    </div>
  );
}
