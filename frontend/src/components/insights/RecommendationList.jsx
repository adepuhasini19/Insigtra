import { useState } from 'react'
import { ArrowRight, X, Zap, Clock, CheckCircle2 } from 'lucide-react'
import { priorityColor } from '../../utils/formatters'
import './RecommendationList.css'

const PRIORITY_ICON = {
  high:   Zap,
  medium: Clock,
  low:    CheckCircle2,
}

const PRIORITY_STEPS = {
  high:   ['Assign a team owner immediately', 'Set a deadline within 2 weeks', 'Track progress weekly'],
  medium: ['Schedule for next sprint', 'Define success metrics', 'Review in 30 days'],
  low:    ['Add to backlog', 'Review quarterly', 'Implement when resources allow'],
}

export default function RecommendationList({ recommendations }) {
  const [expanded, setExpanded] = useState(null)

  if (!recommendations?.length) return null

  return (
    <div className="reco-panel card">
      <h3 className="reco-heading">Recommendations</h3>
      <div className="reco-list">
        {recommendations.map((r, i) => {
          const Icon = PRIORITY_ICON[r.priority] || CheckCircle2
          const badgeCls = priorityColor(r.priority)
          const isOpen = expanded === i
          const steps = PRIORITY_STEPS[r.priority] || PRIORITY_STEPS.low

          return (
            <div key={i} className={`reco-item ${isOpen ? 'reco-item-open' : ''}`}>
              <div className="reco-item-header" onClick={() => setExpanded(isOpen ? null : i)}>
                <div className="reco-num">{i + 1}</div>
                <div className="reco-body">
                  <div className="reco-top">
                    <h4 className="reco-title">{r.title}</h4>
                    <span className={`badge ${badgeCls}`}>
                      <Icon size={10} />
                      {r.priority}
                    </span>
                  </div>
                  <p className="reco-desc">{r.description}</p>
                </div>
                <div className={`reco-arrow-btn ${isOpen ? 'open' : ''}`}>
                  {isOpen ? <X size={14} /> : <ArrowRight size={14} />}
                </div>
              </div>

              {isOpen && (
                <div className="reco-detail">
                  <div className="reco-detail-section">
                    <p className="reco-detail-label">Action steps</p>
                    <div className="reco-steps">
                      {steps.map((step, j) => (
                        <div key={j} className="reco-step">
                          <div className="reco-step-num">{j + 1}</div>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="reco-detail-section">
                    <p className="reco-detail-label">Why this matters</p>
                    <p className="reco-detail-text">{r.description}</p>
                  </div>
                  <div className="reco-detail-footer">
                    <span className={`badge ${badgeCls}`}>
                      <Icon size={10} /> {r.priority} priority
                    </span>
                    <span className="reco-detail-note">
                      {r.priority === 'high'   ? 'Act within 2 weeks' :
                       r.priority === 'medium' ? 'Act within 30 days' :
                       'Act within quarter'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}