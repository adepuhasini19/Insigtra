import { TrendingUp, AlertTriangle, Link, Info, CheckCircle } from 'lucide-react'
import { severityColor } from '../../utils/formatters'
import './InsightCard.css'

const TYPE_ICON = {
  trend:       TrendingUp,
  anomaly:     AlertTriangle,
  correlation: Link,
  summary:     Info,
}

const TYPE_LABEL = {
  trend: 'Trend', anomaly: 'Anomaly', correlation: 'Correlation', summary: 'Summary',
}

export default function InsightCard({ insight }) {
  const Icon = TYPE_ICON[insight.type] || Info
  const badgeCls = severityColor(insight.severity)

  return (
    <div className={`insight-card card insight-${insight.severity}`}>
      <div className="insight-header">
        <div className="insight-icon-wrap">
          <Icon size={16} />
        </div>
        <div className="insight-meta">
          <span className={`badge ${badgeCls}`}>{TYPE_LABEL[insight.type] || insight.type}</span>
          {insight.metric && <span className="insight-metric">{insight.metric}</span>}
        </div>
        {insight.value != null && (
          <div className="insight-value">
            {typeof insight.value === 'number'
              ? Number(insight.value).toLocaleString()
              : String(insight.value)}
          </div>
        )}
      </div>
      <h4 className="insight-title">{insight.title}</h4>
      <p className="insight-desc">{insight.description}</p>
    </div>
  )
}
