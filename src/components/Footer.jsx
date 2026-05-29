import { ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-subtle)',
      padding: '40px 0',
      background: 'var(--bg-panel)',
      marginTop: 'auto'
    }}>
      <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck color="var(--accent-cyan)" size={24} />
          <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1.2rem' }}>
            Aegis<span className="text-gradient-cyan">Sync</span>
          </span>
        </div>
        
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} Smart Hostel Attendance Management System. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
