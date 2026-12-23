import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { 
  Users, Map, Sprout, Tractor, Maximize, Wheat, 
  TrendingUp, Activity, Plus, ShieldCheck, Sparkles,
  Layers, ArrowUpRight, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import FieldOnboardingModal from '../components/modals/FieldOnboardingModal';
import GrowerModal from '../components/modals/GrowerModal';
import VarietyModal from '../components/modals/VarietyModal';
import AssetModal from '../components/modals/AssetModal';

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [countryData, setCountryData] = useState([]);
  const [yearData, setYearData] = useState([]);
  const [varietyBreakdown, setVarietyBreakdown] = useState([]);
  const [fleetBreakdown, setFleetBreakdown] = useState([]);
  const [assetStatusSummary, setAssetStatusSummary] = useState({ active: 0, inactive: 0, total: 0 });
  const [recentAudits, setRecentAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Quick Action Modals
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [showGrowerModal, setShowGrowerModal] = useState(false);
  const [showVarietyModal, setShowVarietyModal] = useState(false);
  const [showAssetModal, setShowAssetModal] = useState(false);

  const { user } = useAuth();

  const loadDashboardData = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) return;
    setLoading(true);
    try {
      const [dash, byCountry, byYear, byVar, assetsRes, auditsRes] = await Promise.all([
        api('/dashboard/').catch(err => { console.warn('Dashboard error:', err); return null; }),
        api('/reports/growers-by-country/').catch(err => { console.warn('Country report error:', err); return null; }),
        api('/reports/fields-by-year/').catch(err => { console.warn('Year report error:', err); return null; }),
        api('/reports/variety-summary/').catch(err => { console.warn('Variety report error:', err); return null; }),
        api('/assets/').catch(err => { console.warn('Assets error:', err); return null; }),
        api('/audit-logs/?page_size=6').catch(() => null),
      ]);

      // KPIs directly from DB
      if (dash?.data) {
        setKpis(dash.data);
      }

      // Country data directly from DB
      const cList = byCountry?.data || byCountry;
      if (Array.isArray(cList)) {
        setCountryData(cList.map(r => ({ 
          name: r.country || 'Unknown', 
          Growers: r.count || 0,
          total_area: r.total_area || 0
        })));
      }

      // Year trajectory data directly from DB
      const yList = byYear?.data || byYear;
      if (Array.isArray(yList)) {
        setYearData(yList.map(r => ({
          year: String(r.year || ''),
          Fields: r.count || 0,
          EstimatedArea: parseFloat(r.total_area || 0)
        })).sort((a, b) => a.year.localeCompare(b.year)));
      }

      // Variety distribution directly from DB
      const vList = byVar?.data || byVar;
      if (Array.isArray(vList)) {
        setVarietyBreakdown(vList.map(v => ({
          name: v.potato_variety || v.variety || 'Unknown',
          value: parseFloat(v.total_area || 0)
        })));
      }

      // Machinery telemetry dynamic grouping from DB
      const aList = assetsRes?.results || assetsRes?.data || assetsRes;
      if (Array.isArray(aList)) {
        const activeCount = aList.filter(a => a.status === 'ACTIVE' || !a.status).length;
        const inactiveCount = aList.length - activeCount;
        setAssetStatusSummary({ active: activeCount, inactive: inactiveCount, total: aList.length });

        const typeMap = {};
        aList.forEach(item => {
          const typeName = item.asset_type_name || (item.name ? item.name.split(' ')[0] : 'Equipment');
          if (!typeMap[typeName]) {
            typeMap[typeName] = { count: 0, deployed: 0 };
          }
          typeMap[typeName].count += 1;
          if (item.status === 'ACTIVE' || !item.status) {
            typeMap[typeName].deployed += 1;
          }
        });

        const palette = ['#22c55e', '#38bdf8', '#fbbf24', '#a855f7', '#ec4899'];
        const groupedFleet = Object.entries(typeMap).map(([type, stats], idx) => ({
          type,
          count: stats.count,
          deployed: stats.deployed,
          color: palette[idx % palette.length]
        }));
        setFleetBreakdown(groupedFleet);
      }

      // Recent Audits directly from DB
      const audList = auditsRes?.results || auditsRes?.data || auditsRes;
      if (Array.isArray(audList)) {
        setRecentAudits(audList.slice(0, 5));
      }
    } catch (err) {
      console.error('Error loading dashboard from database:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (token) {
      loadDashboardData();
    }
  }, []);

  const PIE_COLORS = ['#22c55e', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6'];

  const growthPct = yearData.length >= 2 && yearData[yearData.length - 2].EstimatedArea > 0
    ? Math.round(((yearData[yearData.length - 1].EstimatedArea - yearData[yearData.length - 2].EstimatedArea) / yearData[yearData.length - 2].EstimatedArea) * 100)
    : null;

  return (
    <AppLayout>
      {/* ─── EXECUTIVE BANNER & LIVE STATUS ─── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(13, 35, 24, 0.9) 0%, rgba(20, 55, 36, 0.6) 100%)',
        border: '1px solid rgba(34, 197, 94, 0.25)',
        borderRadius: '16px',
        padding: '24px 28px',
        marginBottom: '24px',
        boxShadow: '0 12px 36px rgba(0,0,0,0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              padding: '3px 10px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--green)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <span style={{ width: '6px', height: '6px', background: 'var(--green)', borderRadius: '50%', boxShadow: '0 0 8px var(--green)' }} />
              Live Telemetry Active
            </span>
            <span style={{ color: 'var(--dim)', fontSize: '13px' }}>Season {new Date().getFullYear()}</span>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', margin: 0, letterSpacing: '-0.3px' }}>
            Welcome back, {user?.first_name || user?.username || 'Operator'}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '13px', marginTop: '4px', maxWidth: '600px' }}>
            AgriPulse Central Intelligence Dashboard — Monitoring real-time crop yields, field plantings, grower registries, and machinery deployments across European operations.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowOnboardModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              padding: '10px 18px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(34, 197, 94, 0.4)',
              transition: 'transform 0.15s ease'
            }}
          >
            <Sparkles size={16} /> Onboard Field
          </button>
          <button
            onClick={() => setShowGrowerModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.06)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Plus size={15} color="#86efac" /> Add Grower
          </button>
          <button
            onClick={() => setShowVarietyModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.06)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Sprout size={15} color="#86efac" /> Assign Variety
          </button>
          <button
            onClick={() => setShowAssetModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.06)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              padding: '10px 16px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Tractor size={15} color="#86efac" /> Deploy Machine
          </button>
        </div>
      </div>

      {/* ─── HIGH IMPACT KPI STATS DIRECT FROM DB ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[
          { 
            title: "Total Growers", 
            value: kpis ? kpis.total_growers : (loading ? '...' : 0), 
            icon: Users, 
            badge: `${countryData.length} ${countryData.length === 1 ? 'Nation' : 'Nations'}`, 
            badgeCol: "var(--green)", 
            sub: "Partnered entities" 
          },
          { 
            title: "Cultivated Fields", 
            value: kpis ? kpis.total_fields : (loading ? '...' : 0), 
            icon: Map, 
            badge: kpis?.total_fields && kpis?.total_area ? `Avg ${(kpis.total_area / kpis.total_fields).toFixed(0)} ha` : '-', 
            badgeCol: "#38bdf8", 
            sub: "Registered plots" 
          },
          { 
            title: "Planted Varieties", 
            value: kpis ? kpis.total_varieties : (loading ? '...' : 0), 
            icon: Sprout, 
            badge: varietyBreakdown.length > 0 ? `Top: ${varietyBreakdown[0].name}` : `${varietyBreakdown.length} Cultivars`, 
            badgeCol: "var(--gold)", 
            sub: "Active crop strains" 
          },
          { 
            title: "Active Machinery", 
            value: kpis ? kpis.total_assets : (loading ? '...' : 0), 
            icon: Tractor, 
            badge: `${fleetBreakdown.reduce((sum, f) => sum + f.deployed, 0)} active nodes`, 
            badgeCol: "var(--green)", 
            sub: "Telemetry connected" 
          },
          { 
            title: "Monitored Land", 
            value: kpis?.total_area !== undefined ? `${Number(kpis.total_area).toFixed(0)} ha` : (loading ? '...' : '0 ha'), 
            icon: Maximize, 
            badge: kpis?.total_area ? `${((kpis.total_area || 0) * 2.47105).toFixed(0)} acres` : '0 acres', 
            badgeCol: "#a78bfa", 
            sub: "Gross coverage" 
          },
          { 
            title: "Cumulative Yield", 
            value: kpis?.total_yield_tonnes !== undefined ? `${Number(kpis.total_yield_tonnes).toLocaleString()} t` : (loading ? '...' : '0 t'), 
            icon: Wheat, 
            badge: kpis?.total_area && kpis?.total_yield_tonnes ? `${(kpis.total_yield_tonnes / kpis.total_area).toFixed(1)} t/ha` : '-', 
            badgeCol: "var(--green)", 
            sub: "Harvest efficiency" 
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div 
              key={idx} 
              className="card" 
              style={{ 
                padding: '20px', 
                position: 'relative', 
                overflow: 'hidden',
                background: 'rgba(255, 255, 255, 0.03)',
                borderColor: 'rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--dim)', fontWeight: 700 }}>
                  {item.title}
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color="#22c55e" />
                </div>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px', letterSpacing: '-0.5px' }}>
                {item.value}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <span style={{ fontSize: '11px', color: 'var(--dim)' }}>{item.sub}</span>
                <span style={{ fontSize: '11px', fontWeight: 600, color: item.badgeCol, background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: '4px' }}>
                  {item.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── CHARTS ROW 1: ACREAGE TIMELINE & VARIETY PIE ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* Acreage Area Chart */}
        <div className="card" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                Cultivation Acreage & Field Trajectory
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--dim)', margin: '2px 0 0' }}>
                Total monitored hectares under active management
              </p>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--green)', fontWeight: 600, background: 'rgba(34,197,94,0.1)', padding: '3px 8px', borderRadius: '6px' }}>
              {growthPct !== null ? `${growthPct >= 0 ? '+' : ''}${growthPct}% YoY` : `${yearData.length} Seasons`}
            </span>
          </div>
          <div style={{ width: '100%', height: '280px', minHeight: '280px' }}>
            {mounted && yearData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yearData} margin={{ top: 10, right: 20, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="year" stroke="var(--dim)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--dim)" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: '#0d2218', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: '#f0fdf4', fontSize: '12px' }} 
                    formatter={(val) => [`${val} ha`, 'Cultivated Area']}
                  />
                  <Area type="monotone" dataKey="EstimatedArea" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#areaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dim)', fontSize: '13px' }}>
                {loading ? 'Querying cultivation trajectory from DB...' : 'No historical cultivation records found in database'}
              </div>
            )}
          </div>
        </div>

        {/* Variety Share Donut */}
        <div className="card" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                Crop Variety Distribution (Hectares)
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--dim)', margin: '2px 0 0' }}>
                Acreage breakdown across top potato cultivars
              </p>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--muted)', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: '6px' }}>
              {varietyBreakdown.length} Cultivars
            </span>
          </div>
          <div style={{ width: '100%', height: '280px', minHeight: '280px', display: 'flex', alignItems: 'center' }}>
            {mounted && varietyBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={varietyBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {varietyBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="rgba(0,0,0,0.5)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: '#0d2218', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: '#f0fdf4', fontSize: '12px' }} 
                    formatter={(val) => [`${val} ha`, 'Planted Area']}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    formatter={(value) => <span style={{ color: 'var(--text)', fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dim)', fontSize: '13px' }}>
                {loading ? 'Querying variety distributions from DB...' : 'No potato variety allocations recorded in database'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── CHARTS ROW 2: GEOGRAPHY & MACHINERY FLEET ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
        {/* Growers by Country Bar Chart */}
        <div className="card" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                Growers by European Country
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--dim)', margin: '2px 0 0' }}>
                Distribution of agricultural partner entities
              </p>
            </div>
            <span style={{ fontSize: '11px', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.1)', padding: '3px 8px', borderRadius: '6px' }}>
              {countryData.length} Nations
            </span>
          </div>
          <div style={{ width: '100%', height: '260px', minHeight: '260px' }}>
            {mounted && countryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countryData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="var(--dim)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--dim)" fontSize={11} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(34,197,94,0.06)' }}
                    contentStyle={{ background: '#0d2218', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: '#f0fdf4', fontSize: '12px' }} 
                  />
                  <Bar dataKey="Growers" fill="#22c55e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--dim)', fontSize: '13px' }}>
                {loading ? 'Querying European telemetry from DB...' : 'No country grower records found in database'}
              </div>
            )}
          </div>
        </div>

        {/* Machinery Fleet Status */}
        <div className="card" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                Machinery Telemetry & Fleet Status
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--dim)', margin: '2px 0 0' }}>
                Active equipment deployed across cultivation fields
              </p>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--green)', background: 'rgba(34, 197, 94, 0.1)', padding: '3px 8px', borderRadius: '6px' }}>
              {fleetBreakdown.reduce((sum, f) => sum + f.deployed, 0)} Units Deployed
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, justifyContent: 'center' }}>
            {fleetBreakdown.length > 0 ? (
              fleetBreakdown.map((item, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>{item.type}</span>
                    <span style={{ color: 'var(--muted)', fontSize: '12px' }}>
                      {item.deployed} of {item.count} Active ({item.count > 0 ? Math.round((item.deployed / item.count) * 100) : 0}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                    <div style={{ width: `${item.count > 0 ? (item.deployed / item.count) * 100 : 0}%`, height: '100%', background: item.color, borderRadius: '6px', transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--dim)', fontSize: '13px' }}>
                {loading ? 'Querying machinery telemetry from DB...' : 'No machinery assets registered in database'}
              </div>
            )}

            <div style={{
              marginTop: '12px',
              padding: '14px',
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={20} color={assetStatusSummary.inactive > 0 ? '#fbbf24' : '#22c55e'} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>
                    {assetStatusSummary.total > 0 
                      ? `${assetStatusSummary.active} of ${assetStatusSummary.total} Telemetry Nodes Active` 
                      : (loading ? 'Querying fleet status...' : 'No Telemetry Nodes Registered')}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--dim)' }}>
                    {assetStatusSummary.inactive > 0 
                      ? `${assetStatusSummary.inactive} machinery units currently offline or in maintenance` 
                      : 'All connected agricultural machinery operational in database'}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowAssetModal(true)}
                style={{ background: 'none', border: '1px solid rgba(34,197,94,0.4)', color: 'var(--green)', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
              >
                + Register Node
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── QUICK ACTION MODALS ─── */}
      <FieldOnboardingModal 
        isOpen={showOnboardModal} 
        onClose={() => setShowOnboardModal(false)} 
        onCompleted={loadDashboardData} 
      />

      <GrowerModal 
        isOpen={showGrowerModal} 
        onClose={() => setShowGrowerModal(false)} 
        onSaved={loadDashboardData} 
      />

      <VarietyModal 
        isOpen={showVarietyModal} 
        onClose={() => setShowVarietyModal(false)} 
        onSaved={loadDashboardData} 
      />

      <AssetModal 
        isOpen={showAssetModal} 
        onClose={() => setShowAssetModal(false)} 
        onSaved={loadDashboardData} 
      />
    </AppLayout>
  );
}
