import { useState } from 'react'

export const emptyEmployee = { name: '', age: '', salary: '', designation: '' }

export function validateEmployee(values) {
  const errors = {}
  const name = values.name.trim()
  const designation = values.designation.trim()
  const age = Number(values.age)
  const salary = Number(values.salary)

  if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (name.length > 100) errors.name = 'Name must be at most 100 characters.'

  if (values.age === '') errors.age = 'Age is required.'
  else if (!Number.isInteger(age) || age < 18 || age > 100) errors.age = 'Age must be a whole number between 18 and 100.'

  if (values.salary === '') errors.salary = 'Salary is required.'
  else if (!(salary > 0)) errors.salary = 'Salary must be greater than 0.'

  if (designation.length < 2) errors.designation = 'Designation must be at least 2 characters.'
  else if (designation.length > 100) errors.designation = 'Designation must be at most 100 characters.'

  return errors
}

export function toPayload(values) {
  return {
    name: values.name.trim(),
    age: Number(values.age),
    salary: Number(values.salary),
    designation: values.designation.trim(),
  }
}

// Shared form used by AddEmployee and UpdateEmployee.
export default function EmployeeForm({ initialValues = emptyEmployee, onSubmit, submitLabel, loading, serverErrors = {}, onCancel }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const allErrors = { ...serverErrors, ...errors }

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validation = validateEmployee(values)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return
    const ok = await onSubmit(toPayload(values))
    if (ok === true && initialValues === emptyEmployee) setValues(emptyEmployee)
  }

  const field = (name, label, type = 'text', extra = {}) => (
    <div className={`form-group ${allErrors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={values[name]} onChange={handleChange} disabled={loading} {...extra} />
      {allErrors[name] && <small className="field-error">{allErrors[name]}</small>}
    </div>
  )

  return (
    <form className="employee-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {field('name', 'Employee Name', 'text', { placeholder: 'e.g. Priya Sharma' })}
        {field('age', 'Age', 'number', { placeholder: '18 - 100', min: 18, max: 100, step: 1 })}
        {field('salary', 'Salary', 'number', { placeholder: 'e.g. 55000', min: 0, step: '0.01' })}
        {field('designation', 'Designation', 'text', { placeholder: 'e.g. Software Engineer' })}
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
