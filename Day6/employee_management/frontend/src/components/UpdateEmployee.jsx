import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getEmployeeById, parseApiError, updateEmployee } from '../api/employeeApi'
import EmployeeForm from './EmployeeForm'
import Message from './Message'

export default function UpdateEmployee() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [loadingRecord, setLoadingRecord] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [message, setMessage] = useState(null)
  const [serverErrors, setServerErrors] = useState({})

  useEffect(() => {
    let active = true
    setLoadingRecord(true)
    getEmployeeById(id)
      .then((data) => active && setEmployee(data))
      .catch((err) => active && setLoadError(parseApiError(err).message))
      .finally(() => active && setLoadingRecord(false))
    return () => { active = false }
  }, [id])

  const handleSubmit = async (payload) => {
    setSaving(true)
    setMessage(null)
    setServerErrors({})
    try {
      const updated = await updateEmployee(id, payload)
      navigate('/employees', {
        state: { message: { type: 'success', text: `Employee "${updated.name}" (ID ${updated.id}) updated successfully.` } },
      })
      return true
    } catch (err) {
      const { message: text, fieldErrors } = parseApiError(err)
      setServerErrors(fieldErrors)
      setMessage({ type: 'error', text })
      return false
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card">
      <h2>Update Employee {employee ? `#${employee.id}` : ''}</h2>
      {loadingRecord && <div className="loading"><span className="spinner" /> Loading employee…</div>}
      <Message type="error" text={loadError} />
      <Message type={message?.type} text={message?.text} onClose={() => setMessage(null)} />
      {employee && (
        <EmployeeForm
          initialValues={{
            name: employee.name,
            age: String(employee.age),
            salary: String(employee.salary),
            designation: employee.designation,
          }}
          onSubmit={handleSubmit}
          submitLabel="Update Employee"
          loading={saving}
          serverErrors={serverErrors}
          onCancel={() => navigate('/employees')}
        />
      )}
      {loadError && (
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/employees')}>
          ← Back to employees
        </button>
      )}
    </section>
  )
}
