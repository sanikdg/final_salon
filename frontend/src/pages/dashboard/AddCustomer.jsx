import { useState, useEffect } from 'react'
import api from '../../services/api.js'
import './AddCustomer.css'

const AddCustomer = ({ onCustomerAdded, showPrintConfirmation, onPrintBill }) => {
  const [customerName, setCustomerName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [services, setServices] = useState([])
  const [employees, setEmployees] = useState([])
  const [packages, setPackages] = useState([])
  const [selectedPackageId, setSelectedPackageId] = useState('')
  const [packageDiscount, setPackageDiscount] = useState(0)

  const [serviceRows, setServiceRows] = useState([
    { id: 1, serviceId: '', employeeId: '', quantity: 1, price: 0 }
  ])
  const [paymentMode, setPaymentMode] = useState('cash')
  const [totalAmount, setTotalAmount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [savedBillData, setSavedBillData] = useState(null)

  // Fetch services and employees on component load
  useEffect(() => {
    fetchServicesAndEmployees()
  }, [])

  // Recalculate total when service rows change
  useEffect(() => {
    calculateTotal()
  }, [serviceRows])

  const fetchServicesAndEmployees = async () => {
    try {
      setFetching(true)
      setError('')

      // Fetch from correct API endpoints including packages
      const [servicesResponse, employeesResponse, packagesResponse] = await Promise.all([
        api.get('/services'),
        api.get('/employees'),
        api.get('/packages') // Assuming packagesAPI route is active
      ])

      const servicesData = servicesResponse.data || []
      const employeesData = employeesResponse.data || []
      const packagesData = packagesResponse.data?.filter(p => p.isActive) || []

      setServices(servicesData)
      setEmployees(employeesData)
      setPackages(packagesData)

      // Validate: Bill creation should fail if no services or employees exist
      if (servicesData.length === 0 && employeesData.length === 0) {
        setError('Cannot create bill: No services and no employees found. Please add services and employees first.')
      } else if (servicesData.length === 0) {
        setError('Cannot create bill: No services found. Please add services from the Services page first.')
      } else if (employeesData.length === 0) {
        setError('Cannot create bill: No employees found. Please add employees from the Employees page first.')
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load services or employees'
      setError(`${errorMsg}. Make sure the backend is running and you are logged in.`)
      console.error('Error fetching data:', err)
      setServices([])
      setEmployees([])
    } finally {
      setFetching(false)
    }
  }

  const calculateTotal = () => {
    const total = serviceRows.reduce((sum, row) => {
      return sum + (row.price * row.quantity)
    }, 0)

    // Apply package discount if a package is selected
    const finalTotal = Math.max(0, total - packageDiscount);
    setTotalAmount(finalTotal)
  }

  const handlePackageSelection = (pkgId) => {
    setSelectedPackageId(pkgId);

    if (!pkgId) {
      // Reset if user unselects the package
      setPackageDiscount(0);
      setServiceRows([{ id: Date.now(), serviceId: '', employeeId: '', quantity: 1, price: 0 }]);
      return;
    }

    const selectedPkg = packages.find(p => p._id === pkgId);
    if (selectedPkg && selectedPkg.services) {
      // Generate new rows for each service in the package
      const newRows = selectedPkg.services.map((svc, index) => {
        // svc in API response is populated with at least _id, name, price
        const servicePrice = svc.price || 0;
        return {
          id: Date.now() + index,
          serviceId: svc._id,
          employeeId: '', // Employee still needs to be selected by the admin
          quantity: 1,
          price: servicePrice
        };
      });

      setServiceRows(newRows);

      // Calculate the global discount applied by this package
      // The discount logic applied to the bill is (Original Price - Discounted Price) 
      const discountToApply = Math.max(0, selectedPkg.originalPrice - selectedPkg.discountedPrice);
      setPackageDiscount(discountToApply);
    }
  }

  const handleAddService = () => {
    setServiceRows([
      ...serviceRows,
      {
        id: Date.now(),
        serviceId: '',
        employeeId: '',
        quantity: 1,
        price: 0
      }
    ])
  }

  const handleRemoveService = (id) => {
    if (serviceRows.length > 1) {
      setServiceRows(serviceRows.filter(row => row.id !== id))
    }
  }

  const handleServiceChange = (id, serviceId) => {
    const selectedService = services.find(s => s._id === serviceId)
    const newRows = serviceRows.map(row => {
      if (row.id === id) {
        return {
          ...row,
          serviceId: serviceId,
          price: selectedService ? selectedService.price : 0
        }
      }
      return row
    })
    setServiceRows(newRows)
  }

  const handleEmployeeChange = (id, employeeId) => {
    const newRows = serviceRows.map(row => {
      if (row.id === id) {
        return { ...row, employeeId: employeeId }
      }
      return row
    })
    setServiceRows(newRows)
  }

  const handleQuantityChange = (id, quantity) => {
    const qty = parseInt(quantity) || 1
    const newRows = serviceRows.map(row => {
      if (row.id === id) {
        return { ...row, quantity: Math.max(1, qty) }
      }
      return row
    })
    setServiceRows(newRows)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validation: Check if services and employees exist
    if (services.length === 0) {
      setError('Cannot create bill: No services available. Please add services from the Services page first.')
      return
    }

    if (employees.length === 0) {
      setError('Cannot create bill: No employees available. Please add employees from the Employees page first.')
      return
    }

    // Validation: Customer name required
    if (!customerName.trim()) {
      setError('Please enter customer name')
      return
    }

    // Validation: Phone Number
    if (!phoneNumber) {
      setError('Please enter a phone number')
      return
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '')
    if (cleanPhone.length < 10) {
      setError('Phone number must contain at least 10 digits')
      return
    }

    // Validation: All service rows must have service and employee selected
    const invalidRows = serviceRows.filter(row => !row.serviceId || !row.employeeId)
    if (invalidRows.length > 0) {
      setError('Please select both service and employee for all service rows')
      return
    }

    // Validation: At least one service must be added
    if (serviceRows.length === 0 || serviceRows.every(row => !row.serviceId)) {
      setError('Please add at least one service to create a bill')
      return
    }

    // Validation: Total amount must be greater than 0
    if (totalAmount <= 0) {
      setError('Total bill amount must be greater than 0')
      return
    }

    // Validation: Payment mode required
    if (!paymentMode) {
      setError('Please select payment mode')
      return
    }

    setLoading(true)

    try {
      // Prepare items array for backend
      // Each item can have a different service and different employee
      const items = serviceRows
        .filter(row => row.serviceId && row.employeeId) // Only include valid rows
        .map(row => ({
          service: row.serviceId,
          employee: row.employeeId,
          price: row.price * row.quantity // Total price for this service (price * quantity)
        }))

      // Final validation: Ensure we have at least one item
      if (items.length === 0) {
        setError('Please add at least one service with an assigned employee')
        setLoading(false)
        return
      }

      const billData = {
        customerName: customerName.trim(),
        phoneNumber: cleanPhone,
        items: items,
        discount: packageDiscount, // The calculated difference
        packageId: selectedPackageId || undefined, // Store package ID for tracking
        paymentMode: paymentMode.toLowerCase()
      }

      // Save bill to MongoDB via API
      const response = await api.post('/bills', billData)

      // Store saved bill data for potential printing
      setSavedBillData(response.data.data)

      if (showPrintConfirmation) {
        setShowPrintModal(true)
      } else {
        setSuccess(`Bill saved successfully! Bill Number: ${response.data.data.billNumber}`)
        setTimeout(() => {
          setSuccess('')
        }, 5000)

        // Reset form
        resetForm()

        // Call callback if provided
        if (onCustomerAdded) {
          onCustomerAdded()
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save bill to MongoDB'
      setError(errorMessage)
      console.error('Error saving bill:', err)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setCustomerName('')
    setPhoneNumber('')
    setServiceRows([
      { id: Date.now(), serviceId: '', employeeId: '', quantity: 1, price: 0 }
    ])
    setPaymentMode('cash')
    setTotalAmount(0)
  }

  const handlePrintConfirm = (print) => {
    if (print && onPrintBill && savedBillData) {
      onPrintBill(savedBillData)
    }

    setShowPrintModal(false)
    setSavedBillData(null)

    // Reset form and call callback
    resetForm()
    if (onCustomerAdded) {
      onCustomerAdded()
    }
  }

  if (fetching) {
    return (
      <div className="add-customer-page">
        <div className="loading">Loading services and employees...</div>
      </div>
    )
  }

  return (
    <div className="add-customer-page">
      <div className="page-header">
        <h1>Create Bill</h1>
      </div>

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

      <div className="bill-form-container">
        <form onSubmit={handleSubmit} className="bill-form">
          {/* Customer Details */}
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="customerName">Customer Name *</label>
              <input
                type="text"
                id="customerName"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value)
                  setError('')
                  setSuccess('')
                }}
                required
                placeholder="Enter customer name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number *</label>
              <div className="phone-input-group">
                <span className="country-code">+91</span>
                <input
                  type="text"
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => {
                    // Restrict to numbers only visually
                    const val = e.target.value.replace(/\D/g, '')
                    setPhoneNumber(val)
                    setError('')
                    setSuccess('')
                  }}
                  required
                  placeholder="e.g. 9876543210"
                />
              </div>
            </div>
          </div>

          {/* Special Package Selection */}
          {packages.length > 0 && (
            <div className="form-section">
              <div className="section-header" style={{ marginBottom: "1rem" }}>
                <h2 style={{ color: "var(--primary-color)" }}>🎁 Apply a Package Deal</h2>
              </div>
              <div className="form-group">
                <select
                  value={selectedPackageId}
                  onChange={(e) => handlePackageSelection(e.target.value)}
                  className="form-select"
                  style={{ border: "2px solid var(--primary-color)", padding: "10px", fontWeight: "bold" }}
                >
                  <option value="">No Package Selected (Custom Bill)</option>
                  {packages.map(pkg => (
                    <option key={pkg._id} value={pkg._id}>
                      {pkg.name} - Pay ₹{pkg.discountedPrice} (Save ₹{pkg.originalPrice - pkg.discountedPrice})
                    </option>
                  ))}
                </select>
                {selectedPackageId && (
                  <p style={{ marginTop: "5px", fontSize: "0.85rem", color: "#666" }}>
                    Note: Services have been automatically populated. Please assign an employee to each.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Services Section */}
          <div className="form-section">
            <div className="section-header">
              <h2>Services</h2>
              <button
                type="button"
                onClick={handleAddService}
                className="btn btn-secondary btn-sm"
              >
                + Add Service
              </button>
            </div>

            <div className="services-table">
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Employee</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Subtotal</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceRows.map((row) => {
                    const selectedService = services.find(s => s._id === row.serviceId)
                    const subtotal = row.price * row.quantity

                    return (
                      <tr key={row.id}>
                        <td>
                          <select
                            value={row.serviceId}
                            onChange={(e) => handleServiceChange(row.id, e.target.value)}
                            required
                            className="form-select"
                          >
                            <option value="">Select Service</option>
                            {services.map(service => (
                              <option key={service._id} value={service._id}>
                                {service.name} - ₹{service.price}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <select
                            value={row.employeeId}
                            onChange={(e) => handleEmployeeChange(row.id, e.target.value)}
                            required
                            className="form-select"
                          >
                            <option value="">Select Employee</option>
                            {employees.map(employee => (
                              <option key={employee._id} value={employee._id}>
                                {employee.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            value={row.quantity}
                            onChange={(e) => handleQuantityChange(row.id, e.target.value)}
                            className="quantity-input"
                          />
                        </td>
                        <td className="price-cell">
                          ₹{row.price.toFixed(2)}
                        </td>
                        <td className="subtotal-cell">
                          ₹{subtotal.toFixed(2)}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleRemoveService(row.id)}
                            disabled={serviceRows.length === 1}
                            className="btn-remove"
                            title="Remove service"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Total and Payment */}
          <div className="form-section">
            <div className="total-section">
              {packageDiscount > 0 && (
                <div className="total-display" style={{ paddingBottom: '0.5rem', borderBottom: '1px dashed #ddd', marginBottom: '0.5rem', fontSize: '1.2rem', color: '#666' }}>
                  <span className="total-label">Subtotal:</span>
                  <span className="total-value">₹{(totalAmount + packageDiscount).toFixed(2)}</span>
                </div>
              )}
              {packageDiscount > 0 && (
                <div className="total-display" style={{ paddingBottom: '0.5rem', marginBottom: '0.5rem', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                  <span className="total-label">Package Savings:</span>
                  <span className="total-value">- ₹{packageDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="total-display" style={{ marginTop: packageDiscount > 0 ? "10px" : "0" }}>
                <span className="total-label">Final Amount:</span>
                <span className="total-value">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="form-group payment-group">
              <label>Payment Mode *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="paymentMode"
                    value="cash"
                    checked={paymentMode === 'cash'}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  />
                  <span>Cash</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="paymentMode"
                    value="upi"
                    checked={paymentMode === 'upi'}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  />
                  <span>UPI</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                loading ||
                totalAmount === 0 ||
                services.length === 0 ||
                employees.length === 0 ||
                serviceRows.some(row => !row.serviceId || !row.employeeId)
              }
            >
              {loading ? 'Saving Bill...' : 'Save Bill to MongoDB'}
            </button>
          </div>

          {/* Help text */}
          {(services.length === 0 || employees.length === 0) && (
            <div className="help-text">
              <p>
                {services.length === 0 && employees.length === 0 && (
                  <>⚠️ Add services from <strong>Services</strong> page and employees from <strong>Employees</strong> page to create bills.</>
                )}
                {services.length === 0 && employees.length > 0 && (
                  <>⚠️ Add services from the <strong>Services</strong> page to create bills.</>
                )}
                {services.length > 0 && employees.length === 0 && (
                  <>⚠️ Add employees from the <strong>Employees</strong> page to create bills.</>
                )}
              </p>
            </div>
          )}
        </form>
      </div>

      {/* Print Confirmation Modal */}
      {showPrintModal && (
        <div className="print-modal-overlay">
          <div className="print-modal-content">
            <div className="print-modal-header">
              <h3>Bill Saved Successfully!</h3>
            </div>
            <div className="print-modal-body">
              <p>Bill Number: <strong>{savedBillData?.billNumber}</strong></p>
              <p>Do you want to print the bill?</p>
            </div>
            <div className="print-modal-actions">
              <button
                className="btn btn-primary"
                onClick={() => handlePrintConfirm(true)}
              >
                Yes, Print Bill
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => handlePrintConfirm(false)}
              >
                No, Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AddCustomer
