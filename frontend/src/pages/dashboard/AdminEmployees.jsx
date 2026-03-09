import { useState, useEffect } from 'react'
import { employeesAPI } from '../../services/api.js'
import './AdminEmployees.css'

const AdminEmployees = () => {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    position: '',
    address: '',
    salary: ''
  })
  const [submitting, setSubmitting] = useState(false)

  // Role options
  const roleOptions = [
    'Mens Staff',
    'Ladies Staff',
    'Reception',
    'Cleaning Staff',
    'Manager',
    'Other'
  ]

  // Fetch employees on component mount
  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await employeesAPI.getAll()
      setEmployees(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employees')
      console.error('Error fetching employees:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'salary' ? (value === '' ? '' : parseFloat(value) || '') : value
    }))
    // Clear errors when user types
    if (error) setError('')
    if (success) setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    // Validation
    if (!formData.name.trim()) {
      setError('Employee name is required')
      setSubmitting(false)
      return
    }

    if (!formData.role.trim()) {
      setError('Employee role is required')
      setSubmitting(false)
      return
    }

    if (!formData.email.trim()) {
      setError('Employee email is required')
      setSubmitting(false)
      return
    }

    if (!formData.phone.trim()) {
      setError('Employee phone is required')
      setSubmitting(false)
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please enter a valid email address')
      setSubmitting(false)
      return
    }

    try {
      const employeeData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role.trim(),
        position: formData.position.trim() || '',
        address: formData.address.trim() || '',
        salary: formData.salary ? parseFloat(formData.salary) : 0
      }

      await employeesAPI.create(employeeData)
      
      setSuccess('Employee added successfully!')
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: '',
        position: '',
        address: '',
        salary: ''
      })

      // Refresh employees list
      await fetchEmployees()

      // Auto-dismiss success message
      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to add employee. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) {
      return
    }

    try {
      setError('')
      await employeesAPI.delete(id)
      setSuccess('Employee deleted successfully!')
      
      // Refresh employees list
      await fetchEmployees()

      // Auto-dismiss success message
      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete employee. Please try again.'
      )
    }
  }

  if (loading) {
    return (
      <div className="admin-employees-page">
        <div className="loading">Loading employees...</div>
      </div>
    )
  }

  return (
    <div className="admin-employees-page">
      <div className="page-header">
        <h1>Manage Employees</h1>
        <p className="page-subtitle">Add, view, and manage salon employees</p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div className="employees-content">
        {/* Add Employee Form */}
        <section className="form-section">
          <h2>Add New Employee</h2>
          <form onSubmit={handleSubmit} className="employee-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Employee Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., John Doe"
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="role">Role *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                  disabled={submitting}
                  className="form-select"
                >
                  <option value="">Select Role</option>
                  {roleOptions.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="employee@salon.com"
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="1234567890"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="position">Position (Optional)</label>
                <input
                  type="text"
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  placeholder="e.g., Senior Stylist"
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="salary">Salary (₹) (Optional)</label>
                <input
                  type="number"
                  id="salary"
                  name="salary"
                  value={formData.salary}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Address (Optional)</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows="2"
                placeholder="Employee address..."
                disabled={submitting}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Adding...' : 'Add Employee'}
              </button>
            </div>
          </form>
        </section>

        {/* Employees List */}
        <section className="list-section">
          <div className="section-header">
            <h2>All Employees ({employees.length})</h2>
          </div>

          {employees.length === 0 ? (
            <div className="empty-state">
              <p>No employees found. Add your first employee above.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="employees-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Position</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee._id}>
                      <td className="employee-name">
                        <strong>{employee.name}</strong>
                      </td>
                      <td className="employee-role">
                        <span className="role-badge">{employee.role}</span>
                      </td>
                      <td className="employee-email">
                        {employee.email}
                      </td>
                      <td className="employee-phone">
                        {employee.phone}
                      </td>
                      <td className="employee-position">
                        {employee.position || '-'}
                      </td>
                      <td className="employee-date">
                        {new Date(employee.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="employee-actions">
                        <button
                          onClick={() => handleDelete(employee._id)}
                          className="btn-delete"
                          title="Delete employee"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminEmployees
