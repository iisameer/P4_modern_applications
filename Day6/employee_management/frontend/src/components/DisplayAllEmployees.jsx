import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getAllEmployees, parseApiError } from '../api/employeeApi'
import DeleteAllEmployees from './DeleteAllEmployees'
import DeleteEmployeeById from './DeleteEmployeeById'
import Message from './Message'

export const formatSalary = (value) =>
  Number(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

export default function DisplayAllEmployees() {
  const navigate = useNavigate()
  const location = useLocation()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(location.state?.message || null)

  const loadEmployees = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setEmployees(await getAllEmployees())
    } catch (err) {
      setError(parseApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEmployees()
    // Clear the one-time flash message from navigation state.
    if (location.state?.message) navigate(location.pathname, { replace: true, state: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadEmployees])

  const handleDeleted = (text) => {
    setMessage({ type: 'success', text })
    loadEmployees()
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>All Employees</h2>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={loadEmployees} disabled={loading}>
            ⟳ Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/add')}>
            + Add Employee
          </button>
        </div>
      </div>

      <Message type={message?.type} text={message?.text} onClose={() => setMessage(null)} />
      {error && (
        <div className="message message-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-small btn-secondary" onClick={loadEmployees}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="loading"><span className="spinner" /> Loading employees…</div>
      ) : !error && employees.length === 0 ? (
        <p className="empty">No employees found. Add your first employee to get started.</p>
      ) : (
        !error && (
          <div className="table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Salary</th>
                  <th>Designation</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td data-label="ID">{emp.id}</td>
                    <td data-label="Name">{emp.name}</td>
                    <td data-label="Age">{emp.age}</td>
                    <td data-label="Salary">{formatSalary(emp.salary)}</td>
                    <td data-label="Designation">{emp.designation}</td>
                    <td data-label="Actions" className="actions">
                      <button type="button" className="btn btn-small btn-edit" onClick={() => navigate(`/edit/${emp.id}`)}>
                        Edit
                      </button>
                      <DeleteEmployeeById
                        employeeId={emp.id}
                        employeeName={emp.name}
                        onDeleted={handleDeleted}
                        onError={(text) => setMessage({ type: 'error', text })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {!loading && employees.length > 0 && (
        <div className="danger-zone">
          <DeleteAllEmployees count={employees.length} onDeleted={handleDeleted} />
        </div>
      )}
    </section>
  )
}
