import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import AddCustomer from './AddCustomer.jsx'
import './EmployeeDashboard.css'

const EmployeeDashboard = () => {
  const navigate = useNavigate()
  const [showAddCustomer, setShowAddCustomer] = useState(false)
  const [recentCustomers, setRecentCustomers] = useState([])
  const [loading, setLoading] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/employee/login')
  }

  useEffect(() => {
    fetchRecentCustomers()
  }, [])

  const fetchRecentCustomers = async () => {
    try {
      setLoading(true)
      const response = await api.get('/bills?limit=5&sort=createdAt')
      setRecentCustomers(response.data)
    } catch (error) {
      console.error('Error fetching recent customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCustomerAdded = () => {
    fetchRecentCustomers()
    setShowAddCustomer(false)
  }

  const handlePrintBill = (billData) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600')

    if (!printWindow) {
      alert('Please allow popups for printing')
      return
    }

    const billContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 400px; margin: 0 auto;">
        <h2 style="text-align: center; color: #2c3e50;">Sarathe International Parlour</h2>
        <div style="border-top: 2px solid #d4a574; margin: 20px 0;"></div>
        <p><strong>Bill Number:</strong> ${billData.billNumber}</p>
        <p><strong>Date:</strong> ${new Date(billData.createdAt).toLocaleDateString()}</p>
        <p><strong>Customer:</strong> ${billData.customerName}</p>
        <div style="border-top: 1px solid #eee; margin: 15px 0;"></div>
        <h4>Services:</h4>
        ${billData.items.map(item => `
          <div style="margin: 10px 0;">
            <p><strong>${item.service?.name || 'Service'}</strong> - ${item.employee?.name || 'Staff'}</p>
            <p style="margin-left: 20px;">₹${item.price}</p>
          </div>
        `).join('')}
        <div style="border-top: 1px solid #eee; margin: 15px 0;"></div>
        <p><strong>Total Amount:</strong> ₹${billData.totalAmount}</p>
        <p><strong>Payment Mode:</strong> ${billData.paymentMode}</p>
        <div style="border-top: 2px solid #d4a574; margin: 20px 0;"></div>
        <p style="text-align: center; color: #666;">Thank you for visiting!</p>
      </div>
    `

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill - ${billData.billNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            @media print { body { margin: 10px; } }
          </style>
        </head>
        <body>
          ${billContent}
        </body>
      </html>
    `)

    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 500)
  }

  if (showAddCustomer) {
    return (
      <div className="employee-dashboard">
        <div className="employee-header">
          <button
            className="back-button"
            onClick={() => setShowAddCustomer(false)}
          >
            ← Back to Dashboard
          </button>
          <h1>Add New Customer</h1>
        </div>
        <AddCustomer
          onCustomerAdded={handleCustomerAdded}
          showPrintConfirmation={true}
          onPrintBill={handlePrintBill}
        />
      </div>
    )
  }

  return (
    <div className="employee-dashboard">
      <div className="employee-header">
        <h1>Employee Dashboard</h1>
        <div className="user-info">
          <span>👤 Employee</span>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="employee-content">
        <div className="welcome-section">
          <h2>Welcome to Employee Portal</h2>
          <p>Manage customer appointments and billing</p>
        </div>

        <div className="quick-actions">
          <div className="action-card primary" onClick={() => setShowAddCustomer(true)}>
            <div className="action-icon">➕</div>
            <h3>Add New Customer</h3>
            <p>Create new customer appointment</p>
          </div>
        </div>

        <div className="recent-activity">
          <h3>Recent Customers</h3>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : recentCustomers.length > 0 ? (
            <div className="customers-list">
              {recentCustomers.map((customer) => (
                <div key={customer._id} className="customer-item">
                  <div className="customer-info">
                    <h4>{customer.customerName}</h4>
                    <p>{new Date(customer.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="customer-details">
                    <span className="amount">₹{customer.totalAmount}</span>
                    <span className="payment-mode">{customer.paymentMode}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-customers">
              <p>No recent customers</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EmployeeDashboard
