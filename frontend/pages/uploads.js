import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { 
  UploadCloud, FileSpreadsheet, Download, CheckCircle, AlertTriangle, 
  Clock, FileText, Check, ArrowDownToLine, RefreshCw, Database, 
  Users, MapPin, Sprout, Tractor, Layers, Search, XCircle
} from 'lucide-react';
import styles from '../styles/uploads.module.css';

export default function Uploads() {
  const [activeTab, setActiveTab] = useState('import'); // 'import' | 'export' | 'history'
  
  // Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorDetails, setErrorDetails] = useState(null);
  const fileInputRef = useRef(null);

  // History State
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historySearch, setHistorySearch] = useState('');

  // Export State
  const [exportLoading, setExportLoading] = useState(null);

  const { showToast } = useToast();

  const fetchHistory = () => {
    setHistoryLoading(true);
    api('/uploads/history/')
      .then(res => {
        const list = res?.data || res?.results || res || [];
        setHistory(Array.isArray(list) ? list : []);
      })
      .catch(err => {
        console.error('Failed to load upload history:', err);
      })
      .finally(() => setHistoryLoading(false));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Drag & Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelected = (file) => {
    const validExts = ['.xlsx', '.xls', '.csv'];
    const lowerName = file.name.toLowerCase();
    const isValid = validExts.some(ext => lowerName.endsWith(ext));

    if (!isValid) {
      showToast('Please select a valid Excel workbook (.xlsx, .xls, or .csv)', 'error');
      return;
    }

    setSelectedFile(file);
    setErrorDetails(null);
    setSuccessMessage('');
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setErrorDetails(null);
    setSuccessMessage('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${API_BASE}/api/v1/uploads/excel/`, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const errMsg = data.error || data.detail || 'Upload failed';
        const details = data?.data?.details || data?.details || null;
        setErrorDetails({ message: errMsg, list: Array.isArray(details) ? details : [] });
        showToast(errMsg, 'error');
      } else {
        const msg = data.data?.message || 'File uploaded and processed successfully!';
        setSuccessMessage(msg);
        showToast(msg, 'success');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchHistory();
      }
    } catch (err) {
      setErrorDetails({ message: err.message || 'Upload error', list: [] });
      showToast(err.message || 'Failed to upload file', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${API_BASE}/api/v1/uploads/template/`, { headers });
      if (!res.ok) throw new Error('Failed to download Excel template');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AgriPulse_Growers_Template.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast('Downloaded Grower Import Template.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to download template', 'error');
    }
  };

  const handleExport = async (type, filename) => {
    setExportLoading(type);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${API_BASE}/api/v1/uploads/export/?type=${type}`, { headers });
      if (!res.ok) throw new Error('Failed to generate Excel export');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast(`Exported ${filename} successfully!`, 'success');
    } catch (err) {
      showToast(err.message || 'Export generation failed', 'error');
    } finally {
      setExportLoading(null);
    }
  };

  // Metrics
  const totalUploads = history.length;
  const totalIngestedRows = history.reduce((acc, h) => acc + (h.success_rows || 0), 0);
  const successfulUploads = history.filter(h => h.status === 'SUCCESS').length;
  const successRate = totalUploads > 0 ? Math.round((successfulUploads / totalUploads) * 100) : 100;

  // Filtered History
  const filteredHistory = history.filter(h => {
    const term = historySearch.toLowerCase();
    return (
      (h.filename && h.filename.toLowerCase().includes(term)) ||
      (h.uploaded_by_email && h.uploaded_by_email.toLowerCase().includes(term)) ||
      (h.status && h.status.toLowerCase().includes(term))
    );
  });

  return (
    <AppLayout>
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              <FileSpreadsheet size={28} color="#22c55e" />
              Data Import & Export Center
            </h1>
            <p className={styles.subtitle}>
              Ingest master agricultural datasets from Excel spreadsheets or download live operational data into Microsoft Excel (.xlsx).
            </p>
          </div>

          {/* Tab Switcher */}
          <div className={styles.tabNav}>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'import' ? styles.activeTabBtn : ''}`}
              onClick={() => setActiveTab('import')}
            >
              <UploadCloud size={16} /> Excel Import
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'export' ? styles.activeTabBtn : ''}`}
              onClick={() => setActiveTab('export')}
            >
              <ArrowDownToLine size={16} /> Data Export
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'history' ? styles.activeTabBtn : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <Clock size={16} /> Upload History ({totalUploads})
            </button>
          </div>
        </div>

        {/* Top KPI Metrics Bar */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIconWrap}>
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className={styles.statValue}>{totalUploads}</div>
              <div className={styles.statLabel}>Workbooks Uploaded</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrap} style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8' }}>
              <Users size={22} />
            </div>
            <div>
              <div className={styles.statValue}>{totalIngestedRows}</div>
              <div className={styles.statLabel}>Total Rows Ingested</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrap} style={{ background: 'rgba(251, 191, 36, 0.12)', color: '#fbbf24' }}>
              <CheckCircle size={22} />
            </div>
            <div>
              <div className={styles.statValue}>{successRate}%</div>
              <div className={styles.statLabel}>Success Rate</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIconWrap} style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7' }}>
              <Database size={22} />
            </div>
            <div>
              <div className={styles.statValue}>XLSX / CSV</div>
              <div className={styles.statLabel}>Supported Formats</div>
            </div>
          </div>
        </div>

        {/* ─── TAB 1: EXCEL IMPORT ─── */}
        {activeTab === 'import' && (
          <div className={styles.importGrid}>
            {/* Left: Drag & Drop Zone */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UploadCloud size={18} color="#22c55e" /> Upload Workbook
              </h2>

              <div 
                className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className={styles.dropzoneIcon}>
                  <FileSpreadsheet size={28} />
                </div>
                <div className={styles.dropzoneTitle}>
                  {isDragging ? 'Drop your spreadsheet here' : 'Drag & drop your Excel file here'}
                </div>
                <p className={styles.dropzoneDesc}>
                  Supports Microsoft Excel (.xlsx, .xls) and CSV format. All rows are validated with atomic database commits.
                </p>
                <button type="button" className={styles.browseBtn}>
                  <UploadCloud size={14} /> Browse from Computer
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={e => e.target.files && handleFileSelected(e.target.files[0])}
                  accept=".xlsx, .xls, .csv" 
                  style={{ display: 'none' }} 
                />
              </div>

              {/* Selected File Box */}
              {selectedFile && (
                <div className={styles.fileCard}>
                  <div className={styles.fileInfo}>
                    <FileSpreadsheet size={24} color="#22c55e" />
                    <div>
                      <div className={styles.fileName}>{selectedFile.name}</div>
                      <div className={styles.fileSize}>{(selectedFile.size / 1024).toFixed(1)} KB • Ready to parse</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    style={{ background: 'transparent', border: 'none', color: 'var(--dim)', cursor: 'pointer' }}
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              )}

              {/* Upload Button */}
              <button 
                className={styles.uploadActionBtn} 
                disabled={!selectedFile || uploading}
                onClick={handleUpload}
              >
                {uploading ? (
                  <>
                    <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Parsing & Validating Workbook...
                  </>
                ) : (
                  <>
                    <UploadCloud size={16} /> Process & Import Workbook
                  </>
                )}
              </button>

              {/* Success Feedback */}
              {successMessage && (
                <div className={styles.successBanner}>
                  <CheckCircle size={18} color="#22c55e" />
                  <div>{successMessage}</div>
                </div>
              )}

              {/* Error Feedback */}
              {errorDetails && (
                <div className={styles.errorBanner}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
                    <AlertTriangle size={18} color="#f87171" />
                    {errorDetails.message}
                  </div>
                  {errorDetails.list && errorDetails.list.length > 0 && (
                    <div className={styles.errorList}>
                      {errorDetails.list.map((err, i) => (
                        <div key={i}>• {err}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Template & Guidelines */}
            <div className={styles.templateCard}>
              <div className={styles.templateTitle}>
                <FileText size={18} color="#22c55e" />
                Grower Import Template
              </div>
              <p style={{ fontSize: '13px', color: 'var(--dim)', lineHeight: '1.5' }}>
                Download our standardized Excel template with pre-styled headers (populated with up to 5 existing grower rows from your database, when available) to avoid column format discrepancies.
              </p>
              
              <button onClick={handleDownloadTemplate} className={styles.downloadTemplateBtn}>
                <Download size={15} /> Download Template (.xlsx)
              </button>

              <div style={{ marginTop: '8px' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>
                  Required Spreadsheet Columns:
                </div>
                <table className={styles.schemaTable}>
                  <thead>
                    <tr>
                      <th>Column Header</th>
                      <th>Type</th>
                      <th>Requirement</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Grower Name</td>
                      <td>Text</td>
                      <td><span className={styles.badgeReq}>REQUIRED</span></td>
                    </tr>
                    <tr>
                      <td>Country</td>
                      <td>Text</td>
                      <td><span className={styles.badgeReq}>REQUIRED</span></td>
                    </tr>
                    <tr>
                      <td>Region</td>
                      <td>Text</td>
                      <td><span className={styles.badgeReq}>REQUIRED</span></td>
                    </tr>
                    <tr>
                      <td>Email</td>
                      <td>Email</td>
                      <td><span className={styles.badgeReq}>REQUIRED</span></td>
                    </tr>
                    <tr>
                      <td>Phone</td>
                      <td>Phone</td>
                      <td><span className={styles.badgeOpt}>OPTIONAL</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: DATA EXPORT CENTER ─── */}
        {activeTab === 'export' && (
          <div className={styles.exportGrid}>
            {/* Export Growers */}
            <div className={styles.exportCard}>
              <div className={styles.exportCardTop}>
                <div className={styles.exportIcon}>
                  <Users size={24} />
                </div>
                <div>
                  <div className={styles.exportName}>Growers Master Registry</div>
                  <div className={styles.exportDesc}>
                    Export all active growers across European nations including locations, emails, and contact phone numbers.
                  </div>
                </div>
              </div>
              <button 
                className={styles.exportBtn}
                disabled={exportLoading === 'growers'}
                onClick={() => handleExport('growers', 'AgriPulse_Growers_Registry.xlsx')}
              >
                {exportLoading === 'growers' ? (
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <Download size={15} />
                )}
                Export Growers (.xlsx)
              </button>
            </div>

            {/* Export Fields */}
            <div className={styles.exportCard}>
              <div className={styles.exportCardTop}>
                <div className={styles.exportIcon} style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8' }}>
                  <MapPin size={24} />
                </div>
                <div>
                  <div className={styles.exportName}>Cultivated Fields & Acreage</div>
                  <div className={styles.exportDesc}>
                    Export agricultural parcels, monitored acreage in hectares, crop year, and linked grower partnerships.
                  </div>
                </div>
              </div>
              <button 
                className={styles.exportBtn}
                disabled={exportLoading === 'fields'}
                onClick={() => handleExport('fields', 'AgriPulse_Cultivated_Fields.xlsx')}
              >
                {exportLoading === 'fields' ? (
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <Download size={15} />
                )}
                Export Fields (.xlsx)
              </button>
            </div>

            {/* Export Varieties */}
            <div className={styles.exportCard}>
              <div className={styles.exportCardTop}>
                <div className={styles.exportIcon} style={{ background: 'rgba(251, 191, 36, 0.12)', color: '#fbbf24' }}>
                  <Sprout size={24} />
                </div>
                <div>
                  <div className={styles.exportName}>Crop Varieties & Cultivars</div>
                  <div className={styles.exportDesc}>
                    Full catalog of registered potato varieties, maturity days, market segments, and target yield projections.
                  </div>
                </div>
              </div>
              <button 
                className={styles.exportBtn}
                disabled={exportLoading === 'varieties'}
                onClick={() => handleExport('varieties', 'AgriPulse_Potato_Varieties.xlsx')}
              >
                {exportLoading === 'varieties' ? (
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <Download size={15} />
                )}
                Export Varieties (.xlsx)
              </button>
            </div>

            {/* Export Fleet */}
            <div className={styles.exportCard}>
              <div className={styles.exportCardTop}>
                <div className={styles.exportIcon} style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7' }}>
                  <Tractor size={24} />
                </div>
                <div>
                  <div className={styles.exportName}>Machinery & Fleet Telemetry</div>
                  <div className={styles.exportDesc}>
                    Export connected tractors, harvesters, hardware IDs, operational status, and asset assignments.
                  </div>
                </div>
              </div>
              <button 
                className={styles.exportBtn}
                disabled={exportLoading === 'assets'}
                onClick={() => handleExport('assets', 'AgriPulse_Fleet_Telemetry.xlsx')}
              >
                {exportLoading === 'assets' ? (
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <Download size={15} />
                )}
                Export Fleet (.xlsx)
              </button>
            </div>

            {/* Export Enterprise Multi-Sheet */}
            <div className={styles.exportCard} style={{ gridColumn: '1 / -1', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
              <div className={styles.exportCardTop}>
                <div className={styles.exportIcon} style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>
                  <Layers size={24} />
                </div>
                <div>
                  <div className={styles.exportName}>Full Enterprise Master Workbook</div>
                  <div className={styles.exportDesc}>
                    Generate a multi-tab Microsoft Excel workbook containing Growers, Fields, Potato Varieties, and Fleet Telemetry in dedicated stylized sheets.
                  </div>
                </div>
              </div>
              <button 
                className={styles.exportBtn}
                style={{ background: 'var(--green-lt)', color: 'var(--green)', border: '1px solid rgba(34, 197, 94, 0.4)', fontWeight: '700' }}
                disabled={exportLoading === 'all'}
                onClick={() => handleExport('all', 'AgriPulse_Master_Enterprise_Dataset.xlsx')}
              >
                {exportLoading === 'all' ? (
                  <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                ) : (
                  <Download size={15} />
                )}
                Download Complete Enterprise Dataset (.xlsx)
              </button>
            </div>
          </div>
        )}

        {/* ─── TAB 3: UPLOAD HISTORY & AUDIT LOG ─── */}
        {activeTab === 'history' && (
          <div className={styles.historySection}>
            <div className={styles.historyHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="#22c55e" />
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#fff' }}>Import Log & Audit History</h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className={styles.historySearch}>
                  <Search size={14} color="var(--dim)" />
                  <input 
                    type="text" 
                    placeholder="Search by filename or user..."
                    value={historySearch}
                    onChange={e => setHistorySearch(e.target.value)}
                  />
                </div>
                <button 
                  onClick={fetchHistory}
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border)', borderRadius: '8px', padding: '6px 12px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}
                >
                  <RefreshCw size={13} className={historyLoading ? 'spin' : ''} /> Refresh
                </button>
              </div>
            </div>

            <div className="tableContainer">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--dim)', fontSize: '12px' }}>
                    <th style={{ padding: '12px 14px' }}>Upload ID</th>
                    <th style={{ padding: '12px 14px' }}>Workbook Filename</th>
                    <th style={{ padding: '12px 14px' }}>Uploaded By</th>
                    <th style={{ padding: '12px 14px' }}>Timestamp</th>
                    <th style={{ padding: '12px 14px' }}>Total Rows</th>
                    <th style={{ padding: '12px 14px' }}>Success Rows</th>
                    <th style={{ padding: '12px 14px' }}>Failed Rows</th>
                    <th style={{ padding: '12px 14px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ padding: '32px', textAlign: 'center', color: 'var(--dim)' }}>
                        No upload history records found.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((row) => (
                      <tr key={row.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#fff' }}>
                        <td style={{ padding: '12px 14px', color: 'var(--dim)' }}>#{row.id}</td>
                        <td style={{ padding: '12px 14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FileSpreadsheet size={15} color="#22c55e" />
                          {row.filename}
                        </td>
                        <td style={{ padding: '12px 14px', color: 'var(--dim)' }}>{row.uploaded_by_email || 'Admin'}</td>
                        <td style={{ padding: '12px 14px', color: 'var(--dim)', fontSize: '12px' }}>
                          {new Date(row.uploaded_date).toLocaleString()}
                        </td>
                        <td style={{ padding: '12px 14px' }}>{row.total_rows}</td>
                        <td style={{ padding: '12px 14px', color: 'var(--green)', fontWeight: '600' }}>{row.success_rows}</td>
                        <td style={{ padding: '12px 14px', color: row.failed_rows > 0 ? 'var(--error)' : 'var(--dim)' }}>
                          {row.failed_rows}
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          {row.status === 'SUCCESS' ? (
                            <span className={styles.statusSuccess}>
                              <Check size={11} /> SUCCESS
                            </span>
                          ) : (
                            <span className={styles.statusFailed}>
                              <XCircle size={11} /> FAILED
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
