import { useNavigate } from 'react-router-dom';
import { default as Zap } from 'lucide-react/dist/esm/icons/zap';
import { default as MapPin } from 'lucide-react/dist/esm/icons/map-pin';
import { default as Clock } from 'lucide-react/dist/esm/icons/clock';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', paddingTop: '4rem' }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'var(--gradient-glow)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Fuel Delivered to Your Location
      </h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        Skip the gas station. Order premium fuel from your phone and we'll fill up your tank wherever you are.
      </p>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '5rem' }}>
        <button className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }} onClick={() => navigate('/order')}>
          Order Fuel Now <Zap size={20} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', textAlign: 'left' }}>
        <div className="glass-panel">
          <MapPin size={32} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Anywhere</h3>
          <p style={{ color: 'var(--text-muted)' }}>At home, work, or stuck on the road. Just drop a pin.</p>
        </div>
        <div className="glass-panel">
          <Clock size={32} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Anytime</h3>
          <p style={{ color: 'var(--text-muted)' }}>Order for immediate delivery or schedule it for later.</p>
        </div>
        <div className="glass-panel">
          <Zap size={32} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Reliable</h3>
          <p style={{ color: 'var(--text-muted)' }}>Top-tier fuel at competitive prices with zero hassle.</p>
        </div>
      </div>
    </div>
  );
}
