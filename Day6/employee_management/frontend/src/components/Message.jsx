export default function Message({ type = 'info', text, onClose }) {
  if (!text) return null
  return (
    <div className={`message message-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{text}</span>
      {onClose && (
        <button type="button" className="message-close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  )
}
