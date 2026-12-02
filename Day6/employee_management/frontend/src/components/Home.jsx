import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllEmployees, parseApiError } from '../api/employeeApi'
import DeleteAllEmployees from './DeleteAllEmployees'
import DeleteEmployeeById from './DeleteEmployeeById'
import DisplayEmployeeById from './DisplayEmployeeById'
import { formatSalary } from './DisplayAllEmployees'
import Message from './Message'

export default function Home() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadStats = useCallback(async () => {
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

  useEffect(() => { loadStats() }, [loadStats])

  const total = employees.length
  const avgSalary = total ? employees.reduce((s, e) => s + Number(e.salary), 0) / total : 0
  const designations = new Set(employees.map((e) => e.designation.toLowerCase())).size

  return (
    <>
      <section className="hero">
        <h1>Employee Management Dashboard</h1>
        <p>Manage employee records stored in MySQL through the FastAPI backend.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/add">+ Add Employee</Link>
          <Link className="btn btn-light" to="/employees">View All Employees</Link>
        </div>
      </section>

      <Message type="error" text={error} />
      <div className="stats">
        <div className="stat"><span className="stat-value">{loading ? '…' : total}</span><span className="stat-label">Total Employees</span></div>
        <div className="stat"><span className="stat-value">{loading ? '…' : formatSalary(avgSalary)}</span><span className="stat-label">Average Salary</span></div>
        <div className="stat"><span className="stat-value">{loading ? '…' : designations}</span><span className="stat-label">Designations</span></div>
      </div>

      <div className="grid-2">
        <DisplayEmployeeById />
        <DeleteEmployeeById onDeleted={loadStats} />
      </div>

      <section className="card">
        <h2>Delete All Employees</h2>
        <p className="muted">Remove every employee record from the database.</p>
        <Message type="success" text={message} onClose={() => setMessage('')} />
        <DeleteAllEmployees
          count={total}
          onDeleted={(text) => { setMessage(text); loadStats() }}
        />
      </section>
    </>
  )
}
