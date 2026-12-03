import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createEmployee, parseApiError } from '../api/employeeApi'
import EmployeeForm from './EmployeeForm'
import Message from './Message'

export default function AddEmployee() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [serverErrors, setServerErrors] = useState({})

  const handleSubmit = async (payload) => {
    setLoading(true)
    setMessage(null)
    setServerErrors({})
    try {
      const created = await createEmployee(payload)
      setMessage({ type: 'success', text: `Employee "${created.name}" added successfully with ID ${created.id}.` })
      return true
    } catch (err) {
      const { message: text, fieldErrors } = parseApiError(err)
      setServerErrors(fieldErrors)
      setMessage({ type: 'error', text })
      return false
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card">
      <h2>Add Employee</h2>
      <p className="muted">Fill in the details below to create a new employee record.</p>
      <Message type={message?.type} text={message?.text} onClose={() => setMessage(null)} />
      <EmployeeForm onSubmit={handleSubmit} submitLabel="Add Employee" loading={loading} serverErrors={serverErrors} />
      {message?.type === 'success' && (
        <p className="after-action">
          <Link to="/employees">View all employees →</Link>
        </p>
      )}
    </section>
  )
}
