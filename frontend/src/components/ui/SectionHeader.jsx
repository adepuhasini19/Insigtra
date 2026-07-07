import './SectionHeader.css'

export default function SectionHeader({ tag, title, sub, actions }) {
  return (
    <div className="section-header">
      <div className="section-header-text">
        {tag && <span className="section-tag">{tag}</span>}
        <h2 className="section-header-title">{title}</h2>
        {sub && <p className="section-header-sub">{sub}</p>}
      </div>
      {actions && <div className="section-header-actions">{actions}</div>}
    </div>
  )
}
