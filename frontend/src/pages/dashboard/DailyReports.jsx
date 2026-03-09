import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api.js'
import './DailyReports.css'

const DailyReports = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [bills, setBills] = useState([])
  const [employeeSummary, setEmployeeSummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [selectedDate])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch bills and employee summary for selected date
      const [billsResponse, employeeResponse] = await Promise.all([
        api.get(`/bills?date=${selectedDate}`),
        api.get(`/reports/employee-summary?date=${selectedDate}`)
      ])

      setBills(billsResponse.data)
      setEmployeeSummary(employeeResponse.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load daily reports'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value)
  }

  // Calculate totals
  const totalCustomers = bills.length
  const totalEarnings = bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0)

  // Format services display (service names only)
  const formatServices = (items) => {
    if (!items || items.length === 0) return 'N/A'
    
    return items.map((item) => {
      return item.service?.name || 'N/A'
    }).join(', ')
  }

  // Format employees display (unique employee names)
  const formatEmployees = (items) => {
    if (!items || items.length === 0) return 'N/A'
    
    const uniqueEmployees = [...new Set(
      items
        .map(item => item.employee?.name)
        .filter(name => name)
    )]
    
    return uniqueEmployees.length > 0 ? uniqueEmployees.join(', ') : 'N/A'
  }

  if (loading) {
    return (
      <div className="daily-reports-page">
        <div className="loading">Loading daily reports...</div>
      </div>
    )
  }

  return (
    <div className="daily-reports-page">
      <div className="page-header">
        <h1>Daily Reports</h1>
        <div className="date-picker-container">
          <label htmlFor="datePicker">Select Date:</label>
          <input
            type="date"
            id="datePicker"
            value={selectedDate}
            onChange={handleDateChange}
            className="date-picker"
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="reports-content">
        {/* Section 1: Customer Bills */}
        <section className="report-section">
          <h2>Customer Bills</h2>
          
          {bills.length === 0 ? (
            <div className="empty-state">
              <p>No bills found for the selected date.</p>
            </div>
          ) : (
            <>
              <div className="table-container">
                <table className="bills-table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Services Taken</th>
                      <th>Employees Assigned</th>
                      <th>Total Bill</th>
                      <th>Payment Mode</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map((bill) => (
                      <tr key={bill._id}>
                        <td className="customer-name">
                          {bill.customerName || 'N/A'}
                        </td>
                        <td className="services-cell">
                          {formatServices(bill.items)}
                        </td>
                        <td className="employees-cell">
                          {formatEmployees(bill.items)}
                        </td>
                        <td className="amount-cell">
                          ₹{bill.totalAmount?.toLocaleString('en-IN') || '0'}
                        </td>
                        <td>
                          <span className={`payment-badge ${bill.paymentMode?.toLowerCase()}`}>
                            {bill.paymentMode?.toUpperCase() || 'N/A'}
                          </span>
                        </td>
                        <td className="actions-cell">
                          <div className="bill-actions">
                            <Link
                              to={`/admin/dashboard/bill/${bill._id}`}
                              className="btn-view"
                              title="View Bill Details"
                            >
                              👁️ View Details
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="summary-cards">
                <div className="summary-card">
                  <div className="summary-card-label">Total Customers</div>
                  <div className="summary-card-value">{totalCustomers}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-card-label">Total Earnings</div>
                  <div className="summary-card-value">
                    ₹{totalEarnings.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Section 2: Employee Summary */}
        <section className="report-section">
          <h2>Employee Summary</h2>
          
          {employeeSummary.length === 0 ? (
            <div className="empty-state">
              <p>No employee data found for the selected date.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="employee-summary-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Number of Customers Attended</th>
                    <th>Services Performed</th>
                    <th>Total Amount Generated</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeSummary.map((item, index) => (
                    <tr key={item.employee?.id || index}>
                      <td className="employee-name">
                        {item.employee?.name || 'N/A'}
                      </td>
                      <td className="text-center">
                        {item.customerCount || '0'}
                      </td>
                      <td className="text-center">
                        {item.totalServices || '0'}
                      </td>
                      <td className="amount-cell">
                        ₹{item.totalRevenue?.toLocaleString('en-IN') || '0'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="3" className="total-label">Total Revenue</td>
                    <td className="total-amount">
                      ₹{employeeSummary.reduce((sum, item) => sum + (item.totalRevenue || 0), 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default DailyReports
