import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../utils/auth';
import { api } from '../../services/api';
import { Bell, Check, Radio } from 'lucide-react';

function formatTimeAgo(dateStr) {
  if (!dateStr) return 'just now';
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export default function Topbar() {
  const router = useRouter();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);
  
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Fetch real notification logs from DB audit log service
  useEffect(() => {
    setLoadingNotifs(true);
    api('/audit-logs/?page_size=8')
      .then(res => {
        const list = res?.results || res?.data || res || [];
        if (Array.isArray(list) && list.length > 0) {
          setNotifications(list.map((log, idx) => ({
            id: log.id || idx,
            text: log.description || `${log.action} performed in ${log.module}`,
            time: formatTimeAgo(log.created_at || log.timestamp),
            read: idx > 2
          })));
        } else {
          setNotifications([]);
        }
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoadingNotifs(false));
  }, []);

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };
  
  const pageTitle = router.pathname === '/' 
    ? 'Dashboard' 
    : router.pathname.replace('/', '').replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());

  const unreadCount = notifications.filter(n => !n.read).length;
  const isAdmin = user?.is_staff || user?.role === 'ADMIN';

  return (
    <header style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      padding: '20px 40px',
      background: 'rgba(10, 26, 15, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div>
        <h1 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text)', margin: 0 }}>
          {pageTitle}
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)} 
            style={{ 
              background: showNotifications ? 'rgba(34, 197, 94, 0.15)' : 'none', 
              border: showNotifications ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid transparent', 
              borderRadius: '8px',
              padding: '8px',
              color: showNotifications ? 'var(--green)' : 'var(--muted)', 
              cursor: 'pointer', 
              position: 'relative', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
            title="Notifications"
          >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span style={{ 
                  position: 'absolute', 
                  top: '4px', 
                  right: '4px', 
                  width: '8px', 
                  height: '8px', 
                  background: '#ef4444', 
                  borderRadius: '50%',
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.8)'
                }} />
              )}
          </button>
          
          {showNotifications && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              width: '340px',
              background: '#0d2218',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '14px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.05)',
              overflow: 'hidden',
              zIndex: 9999
            }}>
              <div style={{ 
                padding: '14px 18px', 
                borderBottom: '1px solid rgba(255,255,255,0.08)', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                background: '#0a1d14'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Notifications</h3>
                  {unreadCount > 0 && (
                    <span style={{ fontSize: '11px', background: 'rgba(34, 197, 94, 0.2)', color: 'var(--green)', padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllRead}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '12px', cursor: 'pointer', padding: 0, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Check size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                      style={{ 
                        padding: '14px 18px', 
                        borderBottom: '1px solid rgba(255,255,255,0.05)', 
                        display: 'flex', 
                        gap: '12px', 
                        background: n.read ? '#0d2218' : 'rgba(34, 197, 94, 0.08)',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <div style={{ 
                        width: '8px', 
                        height: '8px', 
                        background: n.read ? 'rgba(255,255,255,0.2)' : 'var(--primary)', 
                        borderRadius: '50%', 
                        marginTop: '6px', 
                        flexShrink: 0,
                        boxShadow: n.read ? 'none' : '0 0 6px var(--primary)'
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', color: n.read ? 'rgba(240, 253, 244, 0.7)' : 'var(--text)', marginBottom: '4px', lineHeight: 1.4, fontWeight: n.read ? 400 : 500 }}>
                          {n.text}
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{n.time}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '36px 18px', textAlign: 'center', color: 'var(--dim)', fontSize: '13px' }}>
                    {loadingNotifs ? 'Loading audit records...' : 'No new notifications logged'}
                  </div>
                )}
              </div>

              <div style={{ padding: '10px 16px', textAlign: 'center', background: '#0a1d14', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ color: 'var(--muted)', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Radio size={12} color="#22c55e" /> Live audit activity connected
                </span>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ 
            background: isAdmin ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)', 
            padding: '6px 12px', 
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: '600',
            color: isAdmin ? 'var(--green)' : 'var(--muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            border: `1px solid ${isAdmin ? 'rgba(34, 197, 94, 0.3)' : 'var(--border)'}`
            }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--green)', borderRadius: '50%', display: 'inline-block' }}></span>
            {user?.role || (isAdmin ? 'ADMIN' : 'USER')}
            </div>
            
            <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'var(--primary-dark)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '600',
            fontSize: '13px',
            border: '2px solid rgba(255,255,255,0.1)'
            }}>
            {user?.first_name && user?.last_name 
              ? `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
              : (user?.first_name?.[0] || user?.username?.[0] || user?.email?.[0] || 'U').toUpperCase()}
            </div>
        </div>
      </div>
    </header>
  );
}
