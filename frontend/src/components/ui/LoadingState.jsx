import './LoadingState.css'

export default function LoadingState({ message = 'Loading…', sub }) {
  return (
    <div className="loading-state">
      <div className="loading-rings">
        <div className="ring ring-1" />
        <div className="ring ring-2" />
        <div className="ring ring-3" />
        <div className="loading-dot" />
      </div>
      <p className="loading-msg">{message}</p>
      {sub && <p className="loading-sub">{sub}</p>}
    </div>
  )
}
