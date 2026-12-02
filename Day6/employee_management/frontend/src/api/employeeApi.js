import axios from 'axios'
import { API_BASE_URL } from './config'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export const createEmployee = (employee) => api.post('/employees', employee).then((r) => r.data)
export const getAllEmployees = () => api.get('/employees').then((r) => r.data)
export const getEmployeeById = (id) => api.get(`/employees/${id}`).then((r) => r.data)
export const updateEmployee = (id, employee) => api.put(`/employees/${id}`, employee).then((r) => r.data)
export const deleteEmployeeById = (id) => api.delete(`/employees/${id}`).then((r) => r.data)
export const deleteAllEmployees = () => api.delete('/employees').then((r) => r.data)

// Converts an Axios error into a readable message plus FastAPI field errors (422).
export function parseApiError(error) {
  if (!error.response) {
    return {
      message: `Cannot reach the server at ${API_BASE_URL}. Is the FastAPI backend running?`,
      fieldErrors: {},
    }
  }
  const { status, data } = error.response
  if (status === 422 && Array.isArray(data?.detail)) {
    const fieldErrors = {}
    data.detail.forEach((d) => {
      const field = d.loc?.[d.loc.length - 1]
      if (field) fieldErrors[field] = d.msg
    })
    return { message: 'Validation failed. Please correct the highlighted fields.', fieldErrors }
  }
  const detail = typeof data?.detail === 'string' ? data.detail : null
  return { message: detail || `Request failed with status ${status}`, fieldErrors: {} }
}
