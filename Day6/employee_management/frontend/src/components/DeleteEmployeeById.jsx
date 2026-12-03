import { useState } from 'react'
import { deleteEmployeeById, parseApiError } from '../api/employeeApi'
import Message from './Message'

// With `employeeId`, renders a compact row button with inline confirmation (used in the table).
// Without it, renders a standalone card where the user enters an ID.
export default function DeleteEmployeeById({ employeeId, employeeName, onDeleted, onError }) {
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [id, setId] = useState('')
  const [message, setMessage] = useState(null)

  const performDelete = async (targetId) => {
    setLoading(true)
    setMessage(null)
    try {
      const res = await deleteEmployeeById(targetId)
      setConfirming(false)
      setId('')
      if (employeeId == null) setMessage({ type: 'success', text: res.message })
      onDeleted?.(res.message)
    } catch (err) {
      const text = parseApiError(err).message
      if (employeeId == null) setMessage({ type: 'error', text })
      onError?.(text)
      setConfirming(false)
    } finally {
      setLoading(false)
    }
  }

  if (employeeId != null) {
    return confirming ? (
      <span className="confirm-inline">
        <button type="button" className="btn btn-small btn-danger" onClick={() => performDelete(employeeId)} disabled={loading}>
          {loading ? '…' : 'Confirm'}
        </button>
        <button type="button" className="btn btn-small btn-secondary" onClick={() => setConfirming(false)} disabled={loading}>
          Cancel
        </button>
      </span>
    ) : (
      <button
        type="button"
        className="btn btn-small btn-danger"
        onClick={() => setConfirming(true)}
        title={`Delete ${employeeName ?? ''}`}
      >
        Delete
      </button>
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const numericId = Number(id)
    if (!id || !Number.isInteger(numericId) || numericId < 1) {
      setMessage({ type: 'error', text: 'Please enter a valid positive employee ID.' })
      return
    }
    setMessage(null)
    setConfirming(true)
  }

  return (
    <section className="card">
      <h2>Delete Employee by ID</h2>
      <form className="inline-form" onSubmit={handleSubmit} noValidate>
        <input
          type="number"
          min="1"
          placeholder="Enter employee ID"
          value={id}
          onChange={(e) => { setId(e.target.value); setConfirming(false) }}
          aria-label="Employee ID to delete"
        />
        <button type="submit" className="btn btn-danger" disabled={loading || confirming}>Delete</button>
      </form>
      {confirming && (
        <div className="confirm-box">
          <p>Are you sure you want to delete employee with ID <strong>{id}</strong>?</p>
          <button type="button" className="btn btn-danger" onClick={() => performDelete(Number(id))} disabled={loading}>
            {loading ? 'Deleting…' : 'Yes, delete'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} disabled={loading}>
            Cancel
          </button>
        </div>
      )}
      <Message type={message?.type} text={message?.text} onClose={() => setMessage(null)} />
    </section>
  )
}
