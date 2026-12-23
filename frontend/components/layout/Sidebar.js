import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../utils/auth';
import { 
  LayoutDashboard, Users, Map, Sprout, Tractor, 
  BarChart3, Globe2, Upload, UserCircle, LogOut 
} from 'lucide-react';

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Growers', path: '/growers', icon: Users },
    { name: 'Fields', path: '/fields', icon: Map },
    { name: 'Varieties', path: '/varieties', icon: Sprout },
    { name: 'Assets', path: '/assets', icon: Tractor },
    { name: 'Reports', path: '/reports', icon: BarChart3 },
    { name: 'Countries & Regions', path: '/countries-regions', icon: Globe2 },
    { name: 'Excel Import', path: '/uploads', icon: Upload },
    { name: 'Profile', path: '/profile', icon: UserCircle },
  ];

  return (
    <aside style={{ 
      width: 'var(--sidebar-w)', 
      background: 'var(--sidebar)', 
      backdropFilter: 'blur(16px)',
      height: '100vh', 
      padding: '24px 16px', 
      borderRight: '1px solid var(--border)', 
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px', marginTop: '10px' }}>
        <Sprout size={32} color="#22c55e" style={{ marginBottom: '8px' }} />
        <h2 style={{ color: 'var(--green)', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.5px' }}>AgriPulse</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
        {navItems.map(item => {
          const isActive = router.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link 
              key={item.path} 
              href={item.path} 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: '10px',
                color: isActive ? '#fff' : 'var(--muted)',
                background: isActive ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
                fontWeight: isActive ? '600' : '400',
                transition: 'all 0.2s',
                textDecoration: 'none',
                fontSize: '14px'
              }}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div style={{ 
        marginTop: '20px', 
        padding: '16px', 
        background: 'rgba(0,0,0,0.2)', 
        borderRadius: '12px',
        border: '1px solid var(--border)' 
      }}>
        <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text)' }}>
          {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.username || user?.email?.split('@')[0] || 'User')}
        </div>
        <div style={{ color: 'var(--dim)', fontSize: '11px', marginTop: '4px', marginBottom: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.email}
        </div>
        <button 
          onClick={logout} 
          style={{ 
            width: '100%',
            padding: '8px',
            background: 'rgba(248, 113, 113, 0.15)',
            color: 'var(--error)', 
            fontSize: '12px', 
            fontWeight: '600',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <LogOut size={14}/> Sign Out
        </button>
      </div>
    </aside>
  );
}
