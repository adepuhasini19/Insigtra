import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Download, RefreshCw, BarChart2, Sparkles,
  Table, TrendingUp, AlertCircle, Upload
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAnalysis } from '../hooks/useAnalysis'
import { exportReport } from '../utils/api'
import MetricCard from '../components/dashboard/MetricCard'
import StatsTable from '../components/dashboard/StatsTable'
import ChartGrid from '../components/charts/ChartGrid'
import InsightCard from '../components/insights/InsightCard'
import NarrativePanel from '../components/insights/NarrativePanel'
import RecommendationList from '../components/insights/RecommendationList'
import LoadingState from '../components/ui/LoadingState'
import ErrorBanner from '../components/ui/ErrorBanner'
import SectionHeader from '../components/ui/SectionHeader'
import './DashboardPage.css'

const TABS = [
  { id: 'overview',        label: 'Overview',        icon: BarChart2 },
  { id: 'charts',         label: 'Charts',          icon: TrendingUp },
  { id: 'stats',          label: 'Statistics',      icon: Table },
  { id: 'narrative',      label: 'AI Story',        icon: Sparkles },
]

export default function DashboardPage() {
  const { id: fileId } = useParams()
  const {
    uploadResult, analysisResult, narrative, charts,
    loading, errors, clearError,
  } = useApp()
  const { runAll } = useAnalysis()
  const [activeTab, setActiveTab] = useState('overview')
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (fileId) runAll(fileId)
  }, [fileId])

  const handleExport = async (format) => {
    setExporting(true)
    try { await exportReport(fileId, format) }
    catch (e) { console.error(e) }
    finally { setExporting(false) }
  }

  // ── Loading state (first load) ──────────────────────────────────────────
  if (loading.analyze && !analysisResult) {
    return (
      <div className="dashboard-loading">
        <LoadingState
          message="Analyzing your dataset…"
          sub="Running statistical profiling, anomaly detection, and correlation analysis"
        />
      </div>
    )
  }

  if (errors.analyze && !analysisResult) {
    return (
      <div className="dashboard-error">
        <AlertCircle size={40} color="var(--signal)" />
        <h2>Analysis failed</h2>
        <p>{errors.analyze}</p>
        <Link to="/upload" className="btn btn-primary">
          <Upload size={16} /> Upload again
        </Link>
      </div>
    )
  }

  if (!analysisResult) {
    return (
      <div className="dashboard-error">
        <h2>No data found</h2>
        <p>Please upload a file first.</p>
        <Link to="/upload" className="btn btn-primary">
          <Upload size={16} /> Go to upload
        </Link>
      </div>
    )
  }

  // ── Derived summary metrics ─────────────────────────────────────────────
  const numericStats = analysisResult.column_stats.filter(c => c.dtype === 'numeric')
  const totalRows    = uploadResult?.rows ?? '—'
  const totalCols    = uploadResult?.columns ?? analysisResult.column_stats.length
  const totalMissing = analysisResult.column_stats.reduce((a, c) => a + c.missing, 0)
  const anomalyCount = analysisResult.anomalies.length

  return (
    <div className="dashboard">

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="dashboard-topbar">
        <div className="topbar-left">
          <h1 className="dashboard-title">
            {uploadResult?.filename ?? 'Dataset Analysis'}
          </h1>
          <div className="topbar-badges">
            <span className="badge badge-green">{totalRows.toLocaleString?.()} rows</span>
            <span className="badge badge-blue">{totalCols} columns</span>
            {anomalyCount > 0 && (
              <span className="badge badge-orange">{anomalyCount} anomalies</span>
            )}
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="btn btn-ghost"
            onClick={() => runAll(fileId)}
            disabled={loading.analyze}
          >
            <RefreshCw size={14} className={loading.analyze ? 'spin-icon' : ''} />
            Refresh
          </button>
          <div className="export-group">
            <button
              className="btn btn-ghost"
              onClick={() => handleExport('json')}
              disabled={exporting}
            >
              <Download size={14} />
              JSON
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => handleExport('csv')}
              disabled={exporting}
            >
              <Download size={14} />
              CSV
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab nav ──────────────────────────────────────────────────────── */}
      <div className="dashboard-tabs">
        {TABS.map(t => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={15} />
              {t.label}
              {t.id === 'narrative' && (loading.insights) && (
                <span className="tab-loading"><span className="spinner" style={{ width: 12, height: 12, borderWidth: 1.5 }} /></span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── Tab content ──────────────────────────────────────────────────── */}
      <div className="dashboard-body">

        {/* OVERVIEW ─────────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="tab-panel fade-up">

            {/* Summary metrics */}
            <SectionHeader tag="Summary" title="Dataset overview" />
            <div className="metrics-grid">
              <MetricCard label="Total rows"       value={totalRows}    sub="records" />
              <MetricCard label="Columns"          value={totalCols}    sub="fields" />
              <MetricCard label="Numeric columns"  value={numericStats.length} />
              <MetricCard label="Missing values"   value={totalMissing} sub={totalMissing > 0 ? 'need attention' : 'complete!'} />
              <MetricCard label="Anomalies found"  value={anomalyCount} sub={anomalyCount > 0 ? 'outlier columns' : 'none detected'} />
              <MetricCard label="Correlations"
                value={analysisResult.correlations ? Object.keys(analysisResult.correlations).length : 0}
                sub="numeric pairs"
              />
            </div>

            {/* Anomalies */}
            {analysisResult.anomalies.length > 0 && (
              <div style={{ marginTop: 36 }}>
                <SectionHeader tag="Anomalies" title="Detected outliers" />
                <div className="anomaly-list">
                  {analysisResult.anomalies.map((a, i) => (
                    <div key={i} className="anomaly-card card">
                      <div className="anomaly-header">
                        <AlertCircle size={16} color="var(--signal)" />
                        <span className="anomaly-col">{a.column}</span>
                        <span className="badge badge-orange">{a.count} outliers</span>
                      </div>
                      <div className="anomaly-range">
                        <span>Expected: <strong>{a.lower_bound.toFixed(2)} – {a.upper_bound.toFixed(2)}</strong></span>
                        <span>Outlier range: <strong style={{ color: 'var(--signal)' }}>{a.min_outlier.toFixed(2)} – {a.max_outlier.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick insight preview */}
            {narrative && (
              <div style={{ marginTop: 36 }}>
                <SectionHeader
                  tag="AI Insights"
                  title="Key findings"
                  actions={
                    <button className="btn btn-ghost" onClick={() => setActiveTab('narrative')}>
                      Full story <Sparkles size={14} />
                    </button>
                  }
                />
                <div className="insights-grid">
                  {narrative.insights.slice(0, 4).map((ins, i) => (
                    <InsightCard key={i} insight={ins} />
                  ))}
                </div>
              </div>
            )}

            {loading.insights && !narrative && (
              <LoadingState message="AI is generating insights…" sub="This takes 5–15 seconds" />
            )}
            {errors.insights && (
              <ErrorBanner message={errors.insights} onDismiss={() => clearError('insights')} />
            )}
          </div>
        )}

        {/* CHARTS ──────────────────────────────────────────────────────── */}
        {activeTab === 'charts' && (
          <div className="tab-panel fade-up">
            <SectionHeader
              tag="Visualizations"
              title="Interactive charts"
              sub="Auto-generated from your dataset's structure. Click, zoom, and hover to explore."
            />
            {errors.charts && (
              <ErrorBanner message={errors.charts} onDismiss={() => clearError('charts')} />
            )}
            {loading.charts && !charts.length && (
              <LoadingState message="Building charts…" sub="Generating visualizations from your data" />
            )}
            {charts.length > 0
              ? <ChartGrid charts={charts} />
              : !loading.charts && <p className="text-muted">No charts could be generated for this dataset.</p>
            }
          </div>
        )}

        {/* STATS ───────────────────────────────────────────────────────── */}
        {activeTab === 'stats' && (
          <div className="tab-panel fade-up">
            <SectionHeader
              tag="Statistics"
              title="Column-level statistics"
              sub="Full statistical profile of every column in your dataset."
            />
            <StatsTable columnStats={analysisResult.column_stats} />
          </div>
        )}

        {/* NARRATIVE ───────────────────────────────────────────────────── */}
        {activeTab === 'narrative' && (
          <div className="tab-panel fade-up">
            {loading.insights && !narrative && (
              <LoadingState
                message="AI is writing your data story…"
                sub="Analysing patterns and crafting recommendations"
              />
            )}
            {errors.insights && (
              <ErrorBanner message={errors.insights} onDismiss={() => clearError('insights')} />
            )}
            {narrative && (
              <div className="narrative-layout">
                <div className="narrative-main">
                  <NarrativePanel narrative={narrative} />
                  <div style={{ marginTop: 24 }}>
                    <SectionHeader tag="Insights" title="All findings" />
                    <div className="insights-grid">
                      {narrative.insights.map((ins, i) => (
                        <InsightCard key={i} insight={ins} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="narrative-sidebar">
                  <RecommendationList recommendations={narrative.recommendations} />
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
