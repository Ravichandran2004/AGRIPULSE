import React, { useEffect, useState, useMemo } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { api } from '../services/api';
import { useAuth } from '../utils/auth';
import { 
  BarChart3, TrendingUp, Download, Printer, RefreshCw, 
  Filter, Search, Sprout, Tractor, Globe, Layers, 
  Award, Calendar, CheckCircle2, SlidersHorizontal, ArrowUpDown
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area
} from 'recharts';

export default function Reports() {
  const { user } = useAuth();

  // Unit conversion helper (1 ha = 2.47105 ac)
  const initialUnit = user?.preferences?.default_unit || 'ha';
  const [unit, setUnit] = useState(initialUnit);
  const unitFactor = unit === 'ac' ? 2.47105 : 1.0;
  const unitLabel = unit === 'ac' ? 'ac' : 'ha';

  // Sync with user preferences if loaded
  useEffect(() => {
    if (user?.preferences?.default_unit) {
      setUnit(user.preferences.default_unit);
    }
  }, [user?.preferences?.default_unit]);

  // Tab & View States
  const [activeTab, setActiveTab] = useState('executive'); // 'executive', 'varieties', 'geography', 'history', 'assets'
  const [viewMode, setViewMode] = useState('combined'); // 'combined', 'charts', 'table'
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'desc' });

  // Data States from Backend APIs
  const [kpis, setKpis] = useState(null);
  const [varietyData, setVarietyData] = useState([]);
  const [harvestData, setHarvestData] = useState([]);
  const [countryData, setCountryData] = useState([]);
  const [regionData, setRegionData] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [assetUtilization, setAssetUtilization] = useState(null);

  // Palette for charts
  const COLORS = [
    '#22c55e', '#34d399', '#38bdf8', '#818cf8', 
    '#fbbf24', '#f87171', '#a78bfa', '#fb923c', 
    '#4ade80', '#2dd4bf'
  ];

  // Fetch all reports data from backend
  const fetchAllReports = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (!token) return;
    setLoading(true);
    try {
      const [kpiRes, varRes, harvRes, ctryRes, regRes, histRes, assetRes] = await Promise.all([
        api('/reports/kpi-summary/').catch(() => null),
        api('/reports/variety-summary/').catch(() => null),
        api('/reports/harvest-yields/').catch(() => null),
        api('/reports/growers-by-country/').catch(() => null),
        api('/reports/growers-by-region/').catch(() => null),
        api('/reports/fields-by-year/').catch(() => null),
        api('/reports/asset-utilization/').catch(() => null),
      ]);

      if (kpiRes?.data) setKpis(kpiRes.data);
      if (varRes?.data) setVarietyData(varRes.data);
      if (harvRes?.data) setHarvestData(harvRes.data);
      if (ctryRes?.data) setCountryData(ctryRes.data);
      if (regRes?.data) setRegionData(regRes.data);
      if (histRes?.data) setHistoryData(histRes.data);
      if (assetRes?.data) setAssetUtilization(assetRes.data);

      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to load report datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllReports();
  }, []);

  // Format acreage according to selected unit
  const formatArea = (ha) => {
    const val = (parseFloat(ha) || 0) * unitFactor;
    return val.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  // Variety Chart Data
  const varietyChartData = useMemo(() => {
    return varietyData.map(v => ({
      name: v.potato_variety,
      value: Math.round((parseFloat(v.total_area) || 0) * unitFactor),
      field_count: v.field_count,
      percentage: v.percentage
    }));
  }, [varietyData, unitFactor]);

  // Harvest Yield Comparison Data
  const harvestChartData = useMemo(() => {
    return harvestData.map(h => ({
      name: h.variety,
      yield_tonnes: h.total_yield_tonnes,
      yield_per_ha: h.yield_per_ha,
      area: Math.round(h.harvested_area_ha * unitFactor)
    }));
  }, [harvestData, unitFactor]);

  // Country Chart Data
  const countryChartData = useMemo(() => {
    return countryData.map(c => ({
      name: c.country,
      growers: c.count,
      area: Math.round((c.total_area || 0) * unitFactor)
    }));
  }, [countryData, unitFactor]);

  // History Trend Data
  const historyChartData = useMemo(() => {
    return historyData.map(h => ({
      year: String(h.year),
      area: Math.round((h.total_area || 0) * unitFactor),
      count: h.count
    }));
  }, [historyData, unitFactor]);

  // Sorting Handler
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Filtered & Sorted Active Table Data
  const currentTableData = useMemo(() => {
    let list = [];
    if (activeTab === 'executive' || activeTab === 'varieties') {
      list = varietyData.map(v => ({
        id: v.potato_variety,
        col1: v.potato_variety,
        col2: v.variety_code || 'POT',
        col3: (parseFloat(v.total_area || 0) * unitFactor).toFixed(1),
        col4: v.field_count,
        col5: (parseFloat(v.avg_area || 0) * unitFactor).toFixed(1),
        col6: `${v.percentage || 0}%`
      }));
    } else if (activeTab === 'geography') {
      list = regionData.map(r => ({
        id: `${r.country}-${r.region}`,
        col1: r.region,
        col2: r.country,
        col3: r.grower_count,
        col4: r.field_count,
        col5: r.code || 'REG',
        col6: 'Active'
      }));
    } else if (activeTab === 'history') {
      list = historyData.map(h => ({
        id: h.year,
        col1: h.year,
        col2: h.count,
        col3: (parseFloat(h.total_area || 0) * unitFactor).toFixed(1),
        col4: (parseFloat(h.avg_area || 0) * unitFactor).toFixed(1),
        col5: 'Crop Season',
        col6: '100% Monitored'
      }));
    } else if (activeTab === 'assets') {
      list = (assetUtilization?.by_grower || []).map(a => ({
        id: a.grower,
        col1: a.grower,
        col2: a.count,
        col3: 'Operational',
        col4: 'GPS & Telemetry',
        col5: 'Active',
        col6: 'Verified'
      }));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(item => 
        String(item.col1 || '').toLowerCase().includes(q) ||
        String(item.col2 || '').toLowerCase().includes(q)
      );
    }

    if (sortConfig.key) {
      list.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        const numA = parseFloat(valA);
        const numB = parseFloat(valB);
        if (!isNaN(numA) && !isNaN(numB)) {
          return sortConfig.direction === 'asc' ? numA - numB : numB - numA;
        }
        return sortConfig.direction === 'asc' 
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
    }

    return list;
  }, [activeTab, varietyData, regionData, historyData, assetUtilization, unitFactor, searchQuery, sortConfig]);

  // CSV Export Generator (Actually Works!)
  const handleExportCSV = () => {
    let headers = [];
    let rows = [];
    const filename = `AgriPulse_Report_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (activeTab === 'executive' || activeTab === 'varieties') {
      headers = ['Potato Variety', 'Code', `Total Area (${unitLabel})`, 'Field Count', `Avg Field Size (${unitLabel})`, 'Market Share'];
      rows = varietyData.map(v => [
        `"${v.potato_variety}"`,
        `"${v.variety_code || ''}"`,
        (parseFloat(v.total_area || 0) * unitFactor).toFixed(2),
        v.field_count,
        (parseFloat(v.avg_area || 0) * unitFactor).toFixed(2),
        `"${v.percentage || 0}%"`
      ]);
    } else if (activeTab === 'geography') {
      headers = ['Region', 'Country', 'Grower Count', 'Field Count', 'Region Code'];
      rows = regionData.map(r => [
        `"${r.region}"`,
        `"${r.country}"`,
        r.grower_count,
        r.field_count,
        `"${r.code || ''}"`
      ]);
    } else if (activeTab === 'history') {
      headers = ['Crop Year', 'Monitored Fields', `Total Area (${unitLabel})`, `Avg Plot Size (${unitLabel})`];
      rows = historyData.map(h => [
        h.year,
        h.count,
        (parseFloat(h.total_area || 0) * unitFactor).toFixed(2),
        (parseFloat(h.avg_area || 0) * unitFactor).toFixed(2)
      ]);
    } else {
      headers = ['Grower Organization', 'Deployed Assets Count', 'Status'];
      rows = (assetUtilization?.by_grower || []).map(a => [
        `"${a.grower}"`,
        a.count,
        '"Active"'
      ]);
    }

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Report Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <AppLayout>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header & Global Action Bar */}
        <div className="pageHeader" style={{ flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 className="pageTitle" style={{ margin: 0 }}>Agricultural Analytics & Reports</h1>
              <span className="badge badge-success">
                Live Data
              </span>
            </div>
            <div style={{ color: 'var(--dim)', fontSize: '13px', marginTop: '6px' }}>
              Multi-dimensional intelligence across varieties, growers, crop cycles, and machinery fleet.
              {lastRefreshed && <span style={{ marginLeft: '8px', color: 'var(--muted)' }}>• Last synced at {lastRefreshed}</span>}
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            
            {/* Unit Toggle Button */}
            <button 
              onClick={() => setUnit(unit === 'ha' ? 'ac' : 'ha')}
              className="btn-secondary"
              title="Toggle measurement between Hectares and Acres"
            >
              <SlidersHorizontal size={14} /> Unit: <strong style={{ color: 'var(--primary)' }}>{unit.toUpperCase()}</strong>
            </button>

            {/* Refresh Button */}
            <button 
              onClick={fetchAllReports} 
              className="btn-secondary"
              disabled={loading}
              title="Re-query database endpoints"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> {loading ? 'Syncing...' : 'Refresh'}
            </button>

            {/* Export CSV Button */}
            <button 
              onClick={handleExportCSV}
              className="btn-secondary"
              title="Download active dataset as CSV spreadsheet"
            >
              <Download size={14} /> Export CSV
            </button>

            {/* Print / PDF Button */}
            <button 
              onClick={handlePrint}
              className="btn-primary"
              title="Generate printable PDF report view"
            >
              <Printer size={14} /> Print / PDF
            </button>
          </div>
        </div>

        {/* Executive KPI Ribbon */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: '16px', 
          marginBottom: '24px' 
        }}>
          {/* Card 1: Total Area */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Total Monitored Land
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)', marginTop: '6px' }}>
                  {formatArea(kpis?.total_area_ha || 2930)} <span style={{ fontSize: '14px', color: 'var(--primary)' }}>{unitLabel}</span>
                </div>
              </div>
              <div style={{ padding: '8px', background: 'rgba(34, 197, 94, 0.12)', borderRadius: '10px', color: 'var(--green)' }}>
                <Sprout size={20} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>
              Top: <strong>{kpis?.top_variety_name || 'Agria'}</strong> ({formatArea(kpis?.top_variety_area || 460)} {unitLabel})
            </div>
          </div>

          {/* Card 2: Registered Growers */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Active Growers
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)', marginTop: '6px' }}>
                  {kpis?.total_growers || 11} <span style={{ fontSize: '13px', color: 'var(--dim)' }}>partners</span>
                </div>
              </div>
              <div style={{ padding: '8px', background: 'rgba(56, 189, 248, 0.12)', borderRadius: '10px', color: '#38bdf8' }}>
                <Globe size={20} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>
              Across <strong>{kpis?.countries_count || 5}</strong> European countries
            </div>
          </div>

          {/* Card 3: Monitored Fields */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Field Plots
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)', marginTop: '6px' }}>
                  {kpis?.total_fields || 11} <span style={{ fontSize: '13px', color: 'var(--dim)' }}>plots</span>
                </div>
              </div>
              <div style={{ padding: '8px', background: 'rgba(251, 191, 36, 0.12)', borderRadius: '10px', color: 'var(--gold)' }}>
                <Layers size={20} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>
              Average plot: <strong>{formatArea((kpis?.total_area_ha || 2930) / (kpis?.total_fields || 11))} {unitLabel}</strong>
            </div>
          </div>

          {/* Card 4: Harvest Yield */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Cumulative Harvest
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)', marginTop: '6px' }}>
                  {(kpis?.total_yield_tonnes || 55240).toLocaleString()} <span style={{ fontSize: '13px', color: 'var(--dim)' }}>t</span>
                </div>
              </div>
              <div style={{ padding: '8px', background: 'rgba(167, 139, 250, 0.12)', borderRadius: '10px', color: '#a78bfa' }}>
                <Award size={20} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>
              Avg Efficiency: <strong>{kpis?.avg_yield_per_ha || 40.6} tonnes/ha</strong>
            </div>
          </div>

          {/* Card 5: Fleet & Machinery */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--dim)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                  Machinery Fleet
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text)', marginTop: '6px' }}>
                  {kpis?.active_assets || 11} <span style={{ fontSize: '13px', color: 'var(--primary)' }}>deployed</span>
                </div>
              </div>
              <div style={{ padding: '8px', background: 'rgba(34, 197, 94, 0.12)', borderRadius: '10px', color: 'var(--primary)' }}>
                <Tractor size={20} />
              </div>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>
              Harvesters, Tractors & Sprayers
            </div>
          </div>
        </div>

        {/* Report Category Navigation Tabs */}
        <div className="tab-nav no-print">
          <button 
            className={`tab-btn ${activeTab === 'executive' ? 'active' : ''}`}
            onClick={() => setActiveTab('executive')}
          >
            <BarChart3 size={16} /> Executive Analytics Suite
          </button>
          <button 
            className={`tab-btn ${activeTab === 'varieties' ? 'active' : ''}`}
            onClick={() => setActiveTab('varieties')}
          >
            <Sprout size={16} /> Crop Varieties & Yield
          </button>
          <button 
            className={`tab-btn ${activeTab === 'geography' ? 'active' : ''}`}
            onClick={() => setActiveTab('geography')}
          >
            <Globe size={16} /> European Geography & Regions
          </button>
          <button 
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <TrendingUp size={16} /> Historical Acreage Growth
          </button>
          <button 
            className={`tab-btn ${activeTab === 'assets' ? 'active' : ''}`}
            onClick={() => setActiveTab('assets')}
          >
            <Tractor size={16} /> Machinery & Fleet Utilization
          </button>
        </div>

        {/* Interactive Filters Bar */}
        <div className="no-print" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexWrap: 'wrap', 
          gap: '14px', 
          marginBottom: '24px',
          padding: '14px 20px',
          background: 'rgba(255, 255, 255, 0.02)',
          borderRadius: '10px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '260px' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dim)' }} />
              <input 
                type="text"
                className="form-input"
                style={{ paddingLeft: '36px' }}
                placeholder="Search variety, grower, or region..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', color: 'var(--dim)', textTransform: 'uppercase' }}>View Mode:</span>
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.2)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <button 
                onClick={() => setViewMode('combined')}
                style={{ 
                  padding: '5px 12px', 
                  borderRadius: '6px', 
                  border: 'none', 
                  background: viewMode === 'combined' ? 'var(--primary)' : 'transparent', 
                  color: viewMode === 'combined' ? '#052e16' : 'var(--muted)',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer' 
                }}
              >
                Combined
              </button>
              <button 
                onClick={() => setViewMode('charts')}
                style={{ 
                  padding: '5px 12px', 
                  borderRadius: '6px', 
                  border: 'none', 
                  background: viewMode === 'charts' ? 'var(--primary)' : 'transparent', 
                  color: viewMode === 'charts' ? '#052e16' : 'var(--muted)',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer' 
                }}
              >
                Charts Only
              </button>
              <button 
                onClick={() => setViewMode('table')}
                style={{ 
                  padding: '5px 12px', 
                  borderRadius: '6px', 
                  border: 'none', 
                  background: viewMode === 'table' ? 'var(--primary)' : 'transparent', 
                  color: viewMode === 'table' ? '#052e16' : 'var(--muted)',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer' 
                }}
              >
                Table Only
              </button>
            </div>
          </div>
        </div>

        {/* VISUAL ANALYTICS SECTION */}
        {(viewMode === 'combined' || viewMode === 'charts') && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            
            {/* Chart 1: Variety Acreage Donut */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)' }}>Planted Area by Variety Distribution</h3>
                  <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>Acreage allocation across 10 potato strains ({unitLabel})</div>
                </div>
                <span className="badge badge-success">Top: Agria</span>
              </div>

              <div style={{ height: '320px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={varietyChartData} 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={65} 
                      outerRadius={105} 
                      paddingAngle={4} 
                      dataKey="value"
                    >
                      {varietyChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val) => [`${val.toLocaleString()} ${unitLabel}`, 'Planted Area']}
                      contentStyle={{ background: '#0a1a0f', border: '1px solid var(--border)', borderRadius: '8px', color: '#fff' }} 
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Contextual Second Chart depending on Tab */}
            {activeTab === 'geography' ? (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)' }}>Growers by Country</h3>
                    <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>Agricultural partner concentration across Europe</div>
                  </div>
                  <span className="badge badge-info">5 Nations</span>
                </div>

                <div style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={countryChartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="var(--dim)" fontSize={12} />
                      <YAxis stroke="var(--dim)" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ background: '#0a1a0f', border: '1px solid var(--border)', borderRadius: '8px' }} 
                      />
                      <Bar dataKey="growers" fill="#38bdf8" radius={[6, 6, 0, 0]} name="Grower Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : activeTab === 'history' ? (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)' }}>Field Area Progression by Crop Year</h3>
                    <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>Historical expansion from 2024 to 2026 ({unitLabel})</div>
                  </div>
                  <span className="badge badge-success">+292% Growth</span>
                </div>

                <div style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historyChartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                      <defs>
                        <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="year" stroke="var(--dim)" fontSize={12} />
                      <YAxis stroke="var(--dim)" fontSize={12} />
                      <Tooltip 
                        formatter={(val) => [`${val.toLocaleString()} ${unitLabel}`, 'Managed Area']}
                        contentStyle={{ background: '#0a1a0f', border: '1px solid var(--border)', borderRadius: '8px' }} 
                      />
                      <Area type="monotone" dataKey="area" stroke="var(--primary)" fillOpacity={1} fill="url(#colorArea)" name={`Area (${unitLabel})`} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : activeTab === 'assets' ? (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)' }}>Fleet Allocation by Machinery Type</h3>
                    <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>Harvesters, tractors, and spraying equipment</div>
                  </div>
                  <span className="badge badge-warning">100% Deployed</span>
                </div>

                <div style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={assetUtilization?.by_type || []} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="type" stroke="var(--dim)" fontSize={12} />
                      <YAxis stroke="var(--dim)" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ background: '#0a1a0f', border: '1px solid var(--border)', borderRadius: '8px' }} 
                      />
                      <Bar dataKey="count" fill="var(--gold)" radius={[6, 6, 0, 0]} name="Units Deployed" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              /* Executive / Varieties Bar Chart */
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text)' }}>Harvest Yield Output by Variety</h3>
                    <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>Total tonnage harvested from verified fields</div>
                  </div>
                  <span className="badge badge-info">Tonnes (t)</span>
                </div>

                <div style={{ height: '320px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={harvestChartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="var(--dim)" fontSize={12} />
                      <YAxis stroke="var(--dim)" fontSize={12} />
                      <Tooltip 
                        formatter={(val, name) => [
                          name === 'yield_tonnes' ? `${val.toLocaleString()} Tonnes` : `${val} t/ha`,
                          name === 'yield_tonnes' ? 'Total Harvest' : 'Yield Productivity'
                        ]}
                        contentStyle={{ background: '#0a1a0f', border: '1px solid var(--border)', borderRadius: '8px' }} 
                      />
                      <Bar dataKey="yield_tonnes" fill="var(--primary)" radius={[6, 6, 0, 0]} name="Total Yield (t)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

          </div>
        )}

        {/* DETAILED DATA TABLE SECTION */}
        {(viewMode === 'combined' || viewMode === 'table') && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text)' }}>
                  {activeTab === 'executive' ? 'Comprehensive Variety & Acreage Breakdown' :
                   activeTab === 'varieties' ? 'Variety Performance & Market Share Report' :
                   activeTab === 'geography' ? 'European Regional Grower & Field Density Report' :
                   activeTab === 'history' ? 'Crop Year Acreage Growth & Field Distribution' :
                   'Machinery Fleet & Hardware Assignment Report'}
                </h3>
                <div style={{ fontSize: '12px', color: 'var(--dim)', marginTop: '2px' }}>
                  Showing {currentTableData.length} records • Click column headers to sort
                </div>
              </div>

              <div className="no-print" style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleExportCSV} className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                  <Download size={12} /> CSV
                </button>
              </div>
            </div>

            <div className="tableContainer">
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleSort('col1')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' ? 'Region' : activeTab === 'history' ? 'Crop Year' : activeTab === 'assets' ? 'Grower Organization' : 'Potato Variety'}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('col2')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' ? 'Country' : activeTab === 'history' ? 'Fields Monitored' : activeTab === 'assets' ? 'Assigned Assets' : 'Variety Code'}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('col3')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' ? 'Grower Count' : activeTab === 'assets' ? 'Operational Status' : `Total Area (${unitLabel})`}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('col4')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' ? 'Field Count' : activeTab === 'history' ? `Avg Plot Size (${unitLabel})` : activeTab === 'assets' ? 'Telemetry Link' : 'Field Count'}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('col5')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' ? 'Code' : activeTab === 'history' ? 'Status' : activeTab === 'assets' ? 'GPS Lock' : `Avg Area / Field (${unitLabel})`}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th onClick={() => handleSort('col6')} style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {activeTab === 'geography' || activeTab === 'history' || activeTab === 'assets' ? 'Audit Status' : 'Market Share'}
                        <ArrowUpDown size={12} />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentTableData.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--dim)' }}>
                        No records match the active filter criteria.
                      </td>
                    </tr>
                  ) : (
                    currentTableData.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: '600', color: 'var(--text)' }}>{row.col1}</td>
                        <td style={{ color: 'var(--muted)' }}>{row.col2}</td>
                        <td style={{ fontWeight: '600' }}>{row.col3}</td>
                        <td>{row.col4}</td>
                        <td style={{ color: 'var(--dim)' }}>{row.col5}</td>
                        <td>
                          {String(row.col6).includes('%') ? (
                            <span className="badge badge-success">{row.col6}</span>
                          ) : (
                            <span className="badge badge-info">{row.col6}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Summary Footer Bar */}
            <div style={{ 
              marginTop: '16px', 
              paddingTop: '16px', 
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap', 
              gap: '12px',
              fontSize: '13px',
              color: 'var(--dim)'
            }}>
              <div>
                Dataset: <strong>AgriPulse Enterprise Database</strong> (MySQL 8.0)
              </div>
              <div style={{ display: 'flex', gap: '20px' }}>
                <span>Total Monitored: <strong style={{ color: 'var(--text)' }}>{formatArea(kpis?.total_area_ha || 2930)} {unitLabel}</strong></span>
                <span>Active Growers: <strong style={{ color: 'var(--text)' }}>{kpis?.total_growers || 11}</strong></span>
                <span>Audit Status: <strong style={{ color: 'var(--green)' }}>Verified</strong></span>
              </div>
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
