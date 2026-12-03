import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getEmployeeById, parseApiError } from '../api/employeeApi'
import { formatSalary } from './DisplayAllEmployees'
import Message from './Message'

export default function DisplayEmployeeById() {
  const navigate = useNavigate()
  const [id, setId] = useState('')
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    setEmployee(null)
    const numericId = Number(id)
    if (!id || !Number.isInteger(numericId) || numericId < 1) {
      setError('Please enter a valid positive employee ID.')
      return
    }
    setLoading(true)
    setError('')
    try {
      setEmployee(await getEmployeeById(numericId))
    } catch (err) {
      setError(parseApiError(err).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card">
      <h2>Find Employee by ID</h2>
      <form className="inline-form" onSubmit={handleSearch} noValidate>
        <input
          type="number"
          min="1"
          placeholder="Enter employee ID"
          value={id}
          onChange={(e) => setId(e.target.value)}
          aria-label="Employee ID to search"
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
      <Message type="error" text={error} />
      {employee && (
        <div className="employee-details">
          <dl>
            <dt>ID</dt><dd>{employee.id}</dd>
            <dt>Name</dt><dd>{employee.name}</dd>
            <dt>Age</dt><dd>{employee.age}</dd>
            <dt>Salary</dt><dd>{formatSalary(employee.salary)}</dd>
            <dt>Designation</dt><dd>{employee.designation}</dd>
          </dl>
          <button type="button" className="btn btn-small btn-edit" onClick={() => navigate(`/edit/${employee.id}`)}>
            Edit
          </button>
        </div>
      )}
    </section>
  )
}
