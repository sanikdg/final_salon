import { useState, useEffect } from 'react'
import { packagesAPI, servicesAPI } from '../../services/api.js'
import './Packages.css' // We will share the structure and styling but keep classes specific.

const Packages = () => {
    const [packages, setPackages] = useState([])
    const [services, setServices] = useState([]) // For the multi-select dropdown
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        services: [], // Array of service IDs
        discountedPrice: '',
        validityStartDate: '',
        validityEndDate: '',
        isActive: true,
        notifyCustomers: false
    })

    const [calculatedOriginalPrice, setCalculatedOriginalPrice] = useState(0)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchData()
    }, [])

    // Auto-calculate original price whenever selected services change
    useEffect(() => {
        if (services.length > 0 && formData.services.length > 0) {
            const selectedDocs = services.filter(str => formData.services.includes(str._id))
            const total = selectedDocs.reduce((sum, s) => sum + s.price, 0)
            setCalculatedOriginalPrice(total)
        } else {
            setCalculatedOriginalPrice(0)
        }
    }, [formData.services, services])

    const fetchData = async () => {
        try {
            setLoading(true)
            setError('')
            const [pkgsResponse, svcsResponse] = await Promise.all([
                packagesAPI.getAll(),
                servicesAPI.getAll()
            ])

            setPackages(pkgsResponse.data)
            setServices(svcsResponse.data)
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load data')
            console.error('Error fetching data:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target

        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: checked }))
        } else if (name === 'services') {
            // Handle multi-select
            const options = e.target.options
            const selectedVals = []
            for (let i = 0; i < options.length; i++) {
                if (options[i].selected) selectedVals.push(options[i].value)
            }
            setFormData(prev => ({ ...prev, services: selectedVals }))
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: name === 'discountedPrice' ? (value === '' ? '' : parseFloat(value) || '') : value
            }))
        }

        if (error) setError('')
        if (success) setSuccess('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setSubmitting(true)

        // Validation
        if (!formData.name.trim() || formData.services.length === 0 || formData.discountedPrice === '') {
            setError('Please fill out Name, select Services, and enter a Discounted Price')
            setSubmitting(false)
            return
        }

        try {
            await packagesAPI.create({
                ...formData,
                validityStartDate: formData.validityStartDate || undefined,
                validityEndDate: formData.validityEndDate || undefined
            })

            setSuccess('Package built & activated successfully!')
            if (formData.notifyCustomers) {
                setSuccess('Package built successfully! Offer notification sent via WhatsApp.')
            }

            // Reset form
            setFormData({
                name: '',
                description: '',
                services: [],
                discountedPrice: '',
                validityStartDate: '',
                validityEndDate: '',
                isActive: true,
                notifyCustomers: false
            })
            setCalculatedOriginalPrice(0)

            await fetchData() // Refresh table

            setTimeout(() => {
                setSuccess('')
            }, 5000)
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to construct package. Details check.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleToggleStatus = async (id) => {
        try {
            setError('')
            await packagesAPI.toggleStatus(id)
            setSuccess('Package status updated!')
            await fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to toggle status.')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this packaging offer?')) {
            return
        }

        try {
            setError('')
            await packagesAPI.delete(id)
            setSuccess('Package deleted effectively!')
            await fetchData()
            setTimeout(() => setSuccess(''), 3000)
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete package.')
        }
    }

    if (loading) {
        return (
            <div className="admin-services-page">
                <div className="loading">Loading packages capabilities...</div>
            </div>
        )
    }

    return (
        <div className="admin-services-page Packages_Area">
            <div className="page-header">
                <h1>Packages & Offers</h1>
                <p className="page-subtitle">Group services together and apply dynamic discounted offers</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="services-content">
                {/* Add Package Form */}
                <section className="form-section">
                    <h2>Create New Package</h2>
                    <form onSubmit={handleSubmit} className="service-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="name">Package Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="e.g., Summer Special, Bridal Combo..."
                                    disabled={submitting}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="services">Services Included (Hold Ctrl/Cmd to multi-select) *</label>
                                <select
                                    id="services"
                                    name="services"
                                    multiple
                                    value={formData.services}
                                    onChange={handleInputChange}
                                    required
                                    disabled={submitting}
                                    className="package-select-services"
                                >
                                    {services.map(s => (
                                        <option key={s._id} value={s._id}>{s.name} - ₹{s.price}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Package Description (Optional)</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="2"
                                placeholder="Briefly describe what this offer bundles..."
                                disabled={submitting}
                            />
                        </div>

                        <div className="form-row package-prices-row">
                            <div className="form-group">
                                <label>Calculated Original Price (₹)</label>
                                <input
                                    type="number"
                                    value={calculatedOriginalPrice}
                                    disabled
                                    className="calculated-disabled-input"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="discountedPrice">Discounted Offer Price (₹) *</label>
                                <input
                                    type="number"
                                    id="discountedPrice"
                                    name="discountedPrice"
                                    value={formData.discountedPrice}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                    step="0.01"
                                    placeholder="e.g., 499.00"
                                    disabled={submitting}
                                />
                            </div>
                        </div>

                        <div className="form-row package-dates-row">
                            <div className="form-group">
                                <label htmlFor="validityStartDate">Valid From (Optional)</label>
                                <input
                                    type="date"
                                    id="validityStartDate"
                                    name="validityStartDate"
                                    value={formData.validityStartDate}
                                    onChange={handleInputChange}
                                    disabled={submitting}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="validityEndDate">Valid Till (Optional)</label>
                                <input
                                    type="date"
                                    id="validityEndDate"
                                    name="validityEndDate"
                                    value={formData.validityEndDate}
                                    onChange={handleInputChange}
                                    disabled={submitting}
                                />
                            </div>
                        </div>

                        <div className="form-row status-options">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={formData.isActive}
                                    onChange={handleInputChange}
                                    disabled={submitting}
                                />
                                Set Package as Active immediately
                            </label>
                            <label className="checkbox-label whatsapp-checkbox">
                                <input
                                    type="checkbox"
                                    name="notifyCustomers"
                                    checked={formData.notifyCustomers}
                                    onChange={handleInputChange}
                                    disabled={submitting}
                                />
                                📲 Send WhatsApp notification to customers
                            </label>
                        </div>

                        <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? 'Constructing Package...' : 'Create Package'}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Packages List */}
                <section className="list-section">
                    <div className="section-header">
                        <h2>Current Packages ({packages.length})</h2>
                    </div>

                    {packages.length === 0 ? (
                        <div className="empty-state">
                            <p>No packages found. Create one above to start offering deals!</p>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="services-table packages-table">
                                <thead>
                                    <tr>
                                        <th>Package Name</th>
                                        <th>Included Services</th>
                                        <th>Pricing Options</th>
                                        <th style={{ minWidth: "120px" }}>Validity</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {packages.map((pkg) => (
                                        <tr key={pkg._id} className={!pkg.isActive ? 'pkg-inactive' : ''}>
                                            <td className="service-name">
                                                <strong>{pkg.name}</strong>
                                            </td>
                                            <td className="service-included-box" style={{ fontSize: "0.85rem" }}>
                                                {pkg.services.map(ss => ss.name).join(', ')}
                                            </td>
                                            <td className="package-price-cell">
                                                <span className="orig-price" style={{ textDecoration: "line-through", color: "#999", display: "block", fontSize: "0.8rem" }}>₹{pkg.originalPrice}</span>
                                                <strong className="disc-price" style={{ color: "var(--primary-color)" }}>₹{pkg.discountedPrice}</strong>
                                            </td>
                                            <td className="pkg-validity-dates" style={{ fontSize: "0.85rem" }}>
                                                {pkg.validityStartDate || pkg.validityEndDate ? (
                                                    <>
                                                        <div>{pkg.validityStartDate ? new Date(pkg.validityStartDate).toLocaleDateString() : 'N/A'} - </div>
                                                        <div>{pkg.validityEndDate ? new Date(pkg.validityEndDate).toLocaleDateString() : 'No Limit'}</div>
                                                    </>
                                                ) : 'Forever'}
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => handleToggleStatus(pkg._id)}
                                                    className={`btn-status-toggle ${pkg.isActive ? 'btn-active' : 'btn-inactive'}`}
                                                    style={{ padding: "0.3rem 0.6rem", borderRadius: "4px", fontSize: "0.8rem", border: "none", cursor: "pointer", backgroundColor: pkg.isActive ? '#e0f7fa' : '#ffebee', color: pkg.isActive ? '#00796b' : '#c62828' }}
                                                >
                                                    {pkg.isActive ? 'Active' : 'Inactive'}
                                                </button>
                                            </td>
                                            <td className="service-actions">
                                                <button
                                                    onClick={() => handleDelete(pkg._id)}
                                                    className="btn-delete"
                                                    title="Delete package"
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

export default Packages
