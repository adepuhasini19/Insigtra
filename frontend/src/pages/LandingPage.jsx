import { Link } from 'react-router-dom'
import {
  BarChart2, Sparkles, BookOpen, LayoutDashboard,
  Target, Upload, Brain, ArrowRight, CheckCircle2
} from 'lucide-react'
import './LandingPage.css'

const FEATURES = [
  {
    icon: Upload,
    color: 'green',
    title: 'Automatic data analysis',
    desc: 'Upload once. Insightra instantly scans your dataset — detecting patterns, outliers, and key distributions without any configuration.',
  },
  {
    icon: Brain,
    color: 'blue',
    title: 'AI-generated insights',
    desc: 'AI surfaces the 4-6 most important findings from thousands of data points so you never miss the signal in the noise.',
  },
  {
    icon: BookOpen,
    color: 'gold',
    title: 'Human-like storytelling',
    desc: 'Converts technical findings into a clear narrative your entire team can read, understand, and act on — no data science degree required.',
  },
  {
    icon: LayoutDashboard,
    color: 'orange',
    title: 'Interactive dashboards',
    desc: 'Drill into any metric with Plotly-powered charts. Filter, zoom, and slice your data without writing a single query.',
  },
  {
    icon: Target,
    color: 'green',
    title: 'Decision support',
    desc: 'Every insight includes specific, data-backed recommendations — not vague observations. Know exactly what to do next.',
  },
  {
    icon: BarChart2,
    color: 'blue',
    title: 'Multiple chart types',
    desc: 'Line, bar, scatter, pie, heatmaps — the right visualization is automatically selected based on your data\'s structure.',
  },
]

const STEPS = [
  { num: '1', title: 'Upload your dataset', desc: 'Drop in a CSV, XLSX, or JSON file up to 50 MB. Schema detection is automatic.' },
  { num: '2', title: 'AI analyzes patterns', desc: 'Statistical profiling, anomaly detection, and correlation analysis run instantly.' },
  { num: '3', title: 'Get insights & story', desc: 'Receive charts, a narrative, and prioritized recommendations ready to share.' },
]

const USE_CASES = [
  {
    tag: 'Sales',
    tagColor: 'green',
    title: 'Revenue intelligence',
    input: 'Monthly sales CSV from Salesforce export',
    insight: 'Sales dropped 23% in February due to seasonal trends.',
    reco: 'Run targeted Q1 campaigns and increase marketing spend by 15% in Jan–Feb.',
  },
  {
    tag: 'Operations',
    tagColor: 'orange',
    title: 'Supply chain analysis',
    input: 'Inventory & logistics data across 12 regions',
    insight: 'Warehouse C has 31% higher fulfillment time than average.',
    reco: 'Redistribute stock to Warehouses A and B before peak season.',
  },
  {
    tag: 'Marketing',
    tagColor: 'gold',
    title: 'Campaign performance',
    input: 'Multi-channel campaign data — email, paid, organic',
    insight: 'Email campaigns deliver 4× ROI vs paid social for this segment.',
    reco: 'Reallocate 20% of paid budget to email sequences targeting churned users.',
  },
]

export default function LandingPage() {
  return (
    <div className="landing">

      {/* ── Hero ──────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text fade-up">
            <div className="hero-tag">
              <span className="hero-tag-dot" />
              AI-Powered Analytics
            </div>
            <h1 className="hero-title">
              Data that <em>tells</em><br />its own story
            </h1>
            <p className="hero-sub">
              Insightra transforms raw datasets into clear narratives and actionable
              insights — no data science degree required.
            </p>
            <div className="hero-actions">
              <Link to="/upload" className="btn btn-primary">
                <Upload size={16} />
                Upload your data free
              </Link>
              <Link to="/upload" className="btn btn-ghost">
                See how it works
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="hero-trust">
              {['No credit card', 'Results in 60 seconds', 'CSV, XLSX, JSON'].map(t => (
                <span key={t} className="trust-item">
                  <CheckCircle2 size={13} color="var(--accent)" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Mini dashboard mockup */}
          <div className="hero-mockup fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="mockup-bar">
              <span className="mock-dot" style={{ background: '#ff5f57' }} />
              <span className="mock-dot" style={{ background: '#febc2e' }} />
              <span className="mock-dot" style={{ background: '#28c840' }} />
              <span className="mockup-bar-title">Insightra — Sales Report Q2</span>
            </div>
            <div className="mockup-body">
              <div className="mock-stats">
                {[
                  { label: 'Revenue', val: '$2.4M', delta: '+18.2%', up: true },
                  { label: 'Orders',  val: '9,310', delta: '+11.4%', up: true },
                  { label: 'Feb dip', val: '–23%',  delta: 'Seasonal', up: false },
                ].map(s => (
                  <div key={s.label} className="mock-stat">
                    <span className="mock-stat-label">{s.label}</span>
                    <span className="mock-stat-val">{s.val}</span>
                    <span className={`mock-stat-delta ${s.up ? 'up' : 'down'}`}>{s.delta}</span>
                  </div>
                ))}
              </div>

              {/* Mini bar chart */}
              <div className="mock-chart">
                <div className="mock-chart-label">Monthly Sales</div>
                <div className="mock-bars">
                  {[
                    { h: 55, h2: 62, label: 'Jan' },
                    { h: 40, h2: 30, label: 'Feb', alert: true },
                    { h: 50, h2: 58, label: 'Mar' },
                    { h: 46, h2: 66, label: 'Apr' },
                    { h: 42, h2: 72, label: 'May' },
                    { h: 38, h2: 78, label: 'Jun' },
                  ].map((b, i) => (
                    <div key={i} className="mock-bar-group">
                      <div className="mock-bar-pair">
                        <div className="mock-bar prev" style={{ height: b.h + 'px' }} />
                        <div
                          className={`mock-bar curr ${b.alert ? 'alert' : ''}`}
                          style={{ height: b.h2 + 'px', animationDelay: `${0.4 + i * 0.08}s` }}
                        />
                      </div>
                      <span className="mock-bar-label">{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mock-insight">
                <Sparkles size={14} color="var(--accent)" />
                <span>
                  <strong>AI Insight:</strong> Feb dip is seasonal — increase Q1 marketing by 15% to recover.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────── */}
      <section className="how-section">
        <div className="content-inner">
          <div className="center-header">
            <span className="section-tag">How it works</span>
            <h2 className="section-h2">Three steps to clarity</h2>
            <p className="section-p">From raw file to boardroom-ready story in under a minute.</p>
          </div>
          <div className="steps-row">
            {STEPS.map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-num">{s.num}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────── */}
      <section className="features-section">
        <div className="content-inner">
          <div className="center-header">
            <span className="section-tag">Features</span>
            <h2 className="section-h2">Everything your data needs</h2>
          </div>
          <div className="features-grid">
            {FEATURES.map((f, i) => {
              const Icon = f.icon
              return (
                <div key={i} className="feature-card card">
                  <div className={`feature-icon-wrap color-${f.color}`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="feature-title">{f.title}</h3>
                  <p className="feature-desc">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Use cases ─────────────────────────────────── */}
      <section className="usecases-section">
        <div className="content-inner">
          <div className="center-header">
            <span className="section-tag">Use cases</span>
            <h2 className="section-h2">Built for real decisions</h2>
            <p className="section-p">From sales to ops to marketing — Insightra works wherever data should drive action.</p>
          </div>
          <div className="usecases-grid">
            {USE_CASES.map((u, i) => (
              <div key={i} className="usecase-card card">
                <span className={`badge badge-${u.tagColor === 'green' ? 'green' : u.tagColor === 'orange' ? 'orange' : 'gold'}`}>
                  {u.tag}
                </span>
                <h3 className="usecase-title">{u.title}</h3>
                <hr className="usecase-divider" />
                <div className="usecase-row">
                  <span className="usecase-label">Input</span>
                  <span className="usecase-val">{u.input}</span>
                </div>
                <div className="usecase-row">
                  <span className="usecase-label">AI Insight</span>
                  <span className="usecase-val usecase-insight">"{u.insight}"</span>
                </div>
                <div className="usecase-row">
                  <span className="usecase-label">Recommendation</span>
                  <span className="usecase-val">{u.reco}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────── */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2 className="cta-title">Your data has a story to tell</h2>
          <p className="cta-sub">
            Upload a file and get your first AI narrative in under 60 seconds.
            No setup, no data science team required.
          </p>
          <Link to="/upload" className="btn btn-primary cta-btn">
            <Upload size={16} />
            Analyze your data now
          </Link>
        </div>
      </section>

    </div>
  )
}
