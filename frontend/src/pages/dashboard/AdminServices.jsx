import { useState, useEffect } from 'react'
import api, { servicesAPI } from '../../services/api.js'
import './AdminServices.css'

const AdminServices = () => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: ''
  })
  const [submitting, setSubmitting] = useState(false)

  // Fetch services on component mount
  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await servicesAPI.getAll()
      setServices(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services')
      console.error('Error fetching services:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? (value === '' ? '' : parseFloat(value) || '') : value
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
      setError('Service name is required')
      setSubmitting(false)
      return
    }

    if (formData.price === '' || formData.price === null || formData.price < 0) {
      setError('Valid price is required (must be 0 or greater)')
      setSubmitting(false)
      return
    }

    try {
      const serviceData = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        description: formData.description.trim() || ''
      }

      await servicesAPI.create(serviceData)
      
      setSuccess('Service added successfully!')
      
      // Reset form
      setFormData({
        name: '',
        price: '',
        description: ''
      })

      // Refresh services list
      await fetchServices()

      // Auto-dismiss success message
      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to add service. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service?')) {
      return
    }

    try {
      setError('')
      await servicesAPI.delete(id)
      setSuccess('Service deleted successfully!')
      
      // Refresh services list
      await fetchServices()

      // Auto-dismiss success message
      setTimeout(() => {
        setSuccess('')
      }, 3000)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete service. Please try again.'
      )
    }
  }

  if (loading) {
    return (
      <div className="admin-services-page">
        <div className="loading">Loading services...</div>
      </div>
    )
  }

  return (
    <div className="admin-services-page">
      <div className="page-header">
        <h1>Manage Services</h1>
        <p className="page-subtitle">Add, view, and manage salon services</p>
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

      <div className="services-content">
        {/* Add Service Form */}
        <section className="form-section">
          <h2>Add New Service</h2>
          <form onSubmit={handleSubmit} className="service-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Service Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Haircut, Facial, Massage"
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="price">Price (₹) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description (Optional)</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                placeholder="Service description..."
                disabled={submitting}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Adding...' : 'Add Service'}
              </button>
            </div>
          </form>
        </section>

        {/* Services List */}
        <section className="list-section">
          <div className="section-header">
            <h2>All Services ({services.length})</h2>
          </div>

          {services.length === 0 ? (
            <div className="empty-state">
              <p>No services found. Add your first service above.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="services-table">
                <thead>
                  <tr>
                    <th>Service Name</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service._id}>
                      <td className="service-name">
                        <strong>{service.name}</strong>
                      </td>
                      <td className="service-price">
                        ₹{service.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="service-description">
                        {service.description || '-'}
                      </td>
                      <td className="service-date">
                        {new Date(service.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="service-actions">
                        <button
                          onClick={() => handleDelete(service._id)}
                          className="btn-delete"
                          title="Delete service"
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

export default AdminServices
