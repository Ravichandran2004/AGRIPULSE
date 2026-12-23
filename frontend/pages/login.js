import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { useRouter } from 'next/router';
import { useToast } from '../context/ToastContext';
import { 
  Mail, Lock, Eye, EyeOff, AlertTriangle, CheckCircle, 
  Sprout, User, Shield, ArrowRight, Sparkles, Check, Tractor, Globe, Maximize
} from 'lucide-react';
import styles from '../styles/login.module.css';

export default function Login() {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Register State
  const [regForm, setRegForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'MANAGER' // Default to Operations Manager
  });
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [liveStats, setLiveStats] = useState(null);

  const router = useRouter();
  const { showToast } = useToast();

  // Load dynamic public database stats for hero display
  useEffect(() => {
    authService.getPublicStats()
      .then(res => {
        if (res?.data) setLiveStats(res.data);
      })
      .catch(console.error);
  }, []);

  // ─── LOGIN HANDLER ───
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await authService.login(loginEmail, loginPassword);
      setSuccessMsg('Authentication verified. Accessing AgriPulse Dashboard...');
      showToast('Welcome to AgriPulse Enterprise Dashboard!', 'success');
      setTimeout(() => {
        router.push('/dashboard');
      }, 700);
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please verify your credentials.');
      setLoading(false);
    }
  };

  // ─── REGISTRATION HANDLER ───
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (regForm.password !== regForm.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    if (regForm.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      await authService.register(regForm);
      showToast(`Account created for ${regForm.username} with role ${regForm.role}!`, 'success');
      
      // Auto-populate login and sign in
      setLoginEmail(regForm.email);
      setLoginPassword(regForm.password);
      setSuccessMsg('Registration successful! Signing in to your account...');

      // Auto login
      await authService.login(regForm.email, regForm.password);
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
    } catch (err) {
      setError(err.message || 'Failed to create account. Email or username may already exist.');
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      {/* ─── LEFT HERO SECTION (ACTUAL FARMING HERO IMAGE) ─── */}
      <div className={styles.heroSection}>
        <div className={styles.heroOverlay} />
        
        <div className={styles.heroContent}>
          {/* Top Brand */}
          <div className={styles.brandRow}>
            <div className={styles.brandIcon}>
              <Sprout size={24} color="#22c55e" />
            </div>
            <div>
              <div className={styles.brandName}>AgriPulse</div>
              <div className={styles.brandSubtitle}>Intelligent Telemetry & Crop Systems</div>
            </div>
          </div>

          {/* Center Showcase */}
          <div className={styles.heroMain}>
            <div className={styles.heroTag}>
              <Sparkles size={14} /> Next-Generation Precision Farming
            </div>
            <h1 className={styles.heroTitle}>
              Real-time telemetry for <span className={styles.heroTitleHighlight}>modern agriculture.</span>
            </h1>
            <p className={styles.heroDesc}>
              A comprehensive enterprise intelligence platform connecting master grower registries, GPS machinery telemetry, soil allocation, and high-yield crop cycle monitoring.
            </p>

            {/* Live Metrics Cards from DB */}
            <div className={styles.statGrid}>
              <div className={styles.statPill}>
                <div className={styles.statVal}>
                  {liveStats?.cultivated_area_ha !== undefined ? `${Number(liveStats.cultivated_area_ha).toLocaleString()} ha` : '...'}
                </div>
                <div className={styles.statLabel}>Cultivated Land</div>
              </div>
              <div className={styles.statPill}>
                <div className={styles.statVal}>
                  {liveStats?.connected_fleet !== undefined ? `${liveStats.connected_fleet} Units` : '...'}
                </div>
                <div className={styles.statLabel}>Connected Fleet</div>
              </div>
              <div className={styles.statPill}>
                <div className={styles.statVal}>
                  {liveStats?.countries_count !== undefined ? `${liveStats.countries_count} Nations` : '...'}
                </div>
                <div className={styles.statLabel}>European Network</div>
              </div>
            </div>
          </div>

          {/* Bottom Live System Indicator */}
          <div className={styles.heroFooter}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 10px #22c55e' }} />
              <span>Telemetry Gateway: <strong>Online & Verified</strong></span>
            </div>
            <div>© {new Date().getFullYear()} AgriPulse Enterprise Systems</div>
          </div>
        </div>
      </div>

      {/* ─── RIGHT AUTH FORM SECTION ─── */}
      <div className={styles.formSection}>
        <div className={styles.formBox}>
          {/* Mode Switcher Tabs */}
          <div className={styles.tabRow}>
            <button
              type="button"
              className={`${styles.tabBtn} ${tab === 'login' ? styles.tabActive : styles.tabInactive}`}
              onClick={() => { setTab('login'); setError(''); setSuccessMsg(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${tab === 'register' ? styles.tabActive : styles.tabInactive}`}
              onClick={() => { setTab('register'); setError(''); setSuccessMsg(''); }}
            >
              Create Account
            </button>
          </div>

          {/* Header */}
          <div className={styles.portalHeader}>
            <h2 className={styles.portalTitle}>
              {tab === 'login' ? 'Welcome to AgriPulse' : 'Join AgriPulse Platform'}
            </h2>
            <p className={styles.portalSub}>
              {tab === 'login'
                ? 'Enter your enterprise credentials to access agricultural analytics.'
                : 'Register a new operator or manager profile with role-based access.'}
            </p>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className={styles.alertError}>
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <div>{error}</div>
            </div>
          )}
          {successMsg && (
            <div className={styles.alertSuccess}>
              <CheckCircle size={18} style={{ flexShrink: 0 }} />
              <div>{successMsg}</div>
            </div>
          )}

          {/* ─── TAB 1: LOGIN FORM ─── */}
          {tab === 'login' && (
            <form onSubmit={handleLogin}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address</label>
                <div className={styles.inpWrap}>
                  <Mail className={styles.inpIcon} size={16} />
                  <input
                    className={styles.input}
                    type="email"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className={styles.label}>Password</label>
                </div>
                <div className={styles.inpWrap}>
                  <Lock className={styles.inpIcon} size={16} />
                  <input
                    className={styles.input}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className={styles.pwEye}
                    onClick={() => setShowPassword(!showPassword)}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading}
              >
                {loading ? 'Authenticating…' : 'Sign In to Portal →'}
              </button>
            </form>
          )}

          {/* ─── TAB 2: REGISTER FORM WITH ROLE-BASED ACCESS ─── */}
          {tab === 'register' && (
            <form onSubmit={handleRegister}>
              <div className={styles.row2}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>First Name</label>
                  <div className={styles.inpWrap}>
                    <User className={styles.inpIcon} size={15} />
                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Alexander"
                      value={regForm.first_name}
                      onChange={e => setRegForm({ ...regForm, first_name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Last Name</label>
                  <div className={styles.inpWrap}>
                    <User className={styles.inpIcon} size={15} />
                    <input
                      className={styles.input}
                      type="text"
                      placeholder="Cameron"
                      value={regForm.last_name}
                      onChange={e => setRegForm({ ...regForm, last_name: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Username (System ID)</label>
                <div className={styles.inpWrap}>
                  <User className={styles.inpIcon} size={15} />
                  <input
                    className={styles.input}
                    type="text"
                    placeholder="acameron"
                    value={regForm.username}
                    onChange={e => setRegForm({ ...regForm, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address</label>
                <div className={styles.inpWrap}>
                  <Mail className={styles.inpIcon} size={15} />
                  <input
                    className={styles.input}
                    type="email"
                    placeholder="alexander@farm.com"
                    value={regForm.email}
                    onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Platform Role & Permissions</label>
                <div className={styles.inpWrap}>
                  <Shield className={styles.inpIcon} size={15} />
                  <select
                    className={styles.selectInput}
                    value={regForm.role}
                    onChange={e => setRegForm({ ...regForm, role: e.target.value })}
                  >
                    <option value="ADMIN">ADMIN — Full Management & System Control</option>
                    <option value="MANAGER">MANAGER — Farm Operations & Machinery</option>
                    <option value="VIEWER">VIEWER — Agronomist / Read-Only Analyst</option>
                  </select>
                </div>
              </div>

              <div className={styles.row2}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Password</label>
                  <div className={styles.inpWrap}>
                    <Lock className={styles.inpIcon} size={15} />
                    <input
                      className={styles.input}
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Min 8 chars"
                      value={regForm.password}
                      onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Confirm</label>
                  <div className={styles.inpWrap}>
                    <Lock className={styles.inpIcon} size={15} />
                    <input
                      className={styles.input}
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Repeat password"
                      value={regForm.confirm_password}
                      onChange={e => setRegForm({ ...regForm, confirm_password: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading}
              >
                {loading ? 'Creating Account…' : 'Register New Account →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
