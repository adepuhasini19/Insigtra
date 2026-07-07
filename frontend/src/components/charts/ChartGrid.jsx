import PlotlyChart from './PlotlyChart'
import './ChartGrid.css'

export default function ChartGrid({ charts }) {
  if (!charts?.length) return null
  return (
    <div className="chart-grid">
      {charts.map((chart, i) => (
        <PlotlyChart key={i} chartData={chart} />
      ))}
    </div>
  )
}
