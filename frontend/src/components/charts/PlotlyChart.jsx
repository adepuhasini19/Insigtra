import { Suspense, lazy } from 'react'
import './PlotlyChart.css'

// Dynamically import Plotly to keep initial bundle lean
const Plot = lazy(() => import('react-plotly.js'))

const PLOTLY_CONFIG = {
  displaylogo: false,
  responsive: true,
  modeBarButtonsToRemove: ['select2d', 'lasso2d', 'autoScale2d'],
}

const LAYOUT_DEFAULTS = {
  font:   { family: "'DM Sans', sans-serif", size: 13, color: '#3A3D38' },
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor:  'rgba(0,0,0,0)',
  margin: { t: 40, r: 16, b: 48, l: 52 },
  legend: { orientation: 'h', yanchor: 'bottom', y: 1.02, xanchor: 'right', x: 1 },
  xaxis:  { gridcolor: 'rgba(12,15,10,0.06)', zerolinecolor: 'rgba(12,15,10,0.1)' },
  yaxis:  { gridcolor: 'rgba(12,15,10,0.06)', zerolinecolor: 'rgba(12,15,10,0.1)' },
}

export default function PlotlyChart({ chartData }) {
  if (!chartData?.data) return null

  const figure = chartData.data
  const layout = {
    ...LAYOUT_DEFAULTS,
    ...(figure.layout || {}),
    title: {
      text: chartData.title,
      font: { family: "'DM Serif Display', Georgia, serif", size: 16, color: '#0C0F0A' },
      x: 0,
      xanchor: 'left',
      pad: { l: 0 },
    },
    xaxis: { ...LAYOUT_DEFAULTS.xaxis, ...(figure.layout?.xaxis || {}) },
    yaxis: { ...LAYOUT_DEFAULTS.yaxis, ...(figure.layout?.yaxis || {}) },
  }

  return (
    <div className="plotly-wrap card">
      <Suspense fallback={<div className="plotly-loader"><span className="spinner" /></div>}>
        <Plot
          data={figure.data || []}
          layout={layout}
          config={PLOTLY_CONFIG}
          style={{ width: '100%', height: '320px' }}
          useResizeHandler
        />
      </Suspense>
    </div>
  )
}
