import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { fmtNumber } from '../../utils/formatters'
import './MetricCard.css'

export default function MetricCard({ label, value, sub, trend, unit = '' }) {
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus
  const trendClass = trend > 0 ? 'trend-up' : trend < 0 ? 'trend-down' : 'trend-flat'

  return (
    <div className="metric-card card">
      <p className="metric-label">{label}</p>
      <p className="metric-value">
        {typeof value === 'number' ? fmtNumber(value, value % 1 === 0 ? 0 : 2) : value}
        {unit && <span className="metric-unit">{unit}</span>}
      </p>
      {(sub !== undefined || trend !== undefined) && (
        <div className="metric-footer">
          {trend !== undefined && (
            <span className={`metric-trend ${trendClass}`}>
              <TrendIcon size={13} />
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {sub && <span className="metric-sub">{sub}</span>}
        </div>
      )}
    </div>
  )
}
