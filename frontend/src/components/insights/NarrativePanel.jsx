import { Sparkles } from 'lucide-react'
import './NarrativePanel.css'

export default function NarrativePanel({ narrative }) {
  const paragraphs = narrative.full_story
    .split('\n')
    .map(p => p.trim())
    .filter(Boolean)

  return (
    <div className="narrative-panel card">
      <div className="narrative-header">
        <div className="narrative-icon">
          <Sparkles size={18} />
        </div>
        <div>
          <p className="narrative-label">AI Narrative</p>
          <h2 className="narrative-headline">{narrative.headline}</h2>
        </div>
      </div>

      <p className="narrative-summary">{narrative.summary}</p>

      <div className="narrative-divider" />

      <div className="narrative-story">
        {paragraphs.map((p, i) => (
          <p key={i} className="narrative-para">{p}</p>
        ))}
      </div>
    </div>
  )
}
