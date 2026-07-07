import { AlertTriangle, X } from 'lucide-react'
import './ErrorBanner.css'

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div className="error-banner">
      <AlertTriangle size={16} />
      <span className="error-msg">{message}</span>
      {onDismiss && (
        <button className="error-dismiss" onClick={onDismiss}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}
