import { useState } from 'react'
import { deleteAllEmployees, parseApiError } from '../api/employeeApi'
import Message from './Message'

export default function DeleteAllEmployees({ count, onDeleted }) {
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleDeleteAll = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await deleteAllEmployees()
      setConfirming(false)
      onDeleted?.(res.message)
    } catch (err) {
      setError(parseApiError(err).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="delete-all">
      {!confirming ? (
        <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
          🗑 Delete All Employees
        </button>
      ) : (
        <div className="confirm-box">
          <p>
            ⚠️ This will permanently delete <strong>{count != null ? `all ${count}` : 'all'}</strong> employee
            record(s) from the database. This cannot be undone. Continue?
          </p>
          <button type="button" className="btn btn-danger" onClick={handleDeleteAll} disabled={loading}>
            {loading ? 'Deleting…' : 'Yes, delete all'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} disabled={loading}>
            Cancel
          </button>
        </div>
      )}
      <Message type="error" text={error} onClose={() => setError('')} />
    </div>
  )
}
