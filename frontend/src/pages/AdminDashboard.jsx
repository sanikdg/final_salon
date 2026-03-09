import { useState, useEffect } from 'react'
import api from '../services/api.js'
import './AdminDashboard.css'

const AdminDashboard = () => {
  const [dailyReport, setDailyReport] = useState(null)
  const [employeeSummary, setEmployeeSummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch daily report and employee summary in parallel
      const [dailyResponse, employeeResponse] = await Promise.all([
        api.get('/reports/daily'),
        api.get('/reports/employee-summary')
      ])

      setDailyReport(dailyResponse.data)
      setEmployeeSummary(employeeResponse.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load dashboard data'
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-dashboard-loading">
          Loading dashboard...
        </div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <h1>Dashboard Overview</h1>
      </div>

      {error && (
        <div className="admin-dashboard-error">
          {error}
        </div>
      )}

      <div className="admin-dashboard-content">
        {/* Today's Summary Section */}
        <section className="admin-dashboard-section">
          <h2>Today's Summary</h2>
          <div className="summary-cards">
            <div className="summary-card">
              <div className="summary-card-label">Total Earnings</div>
              <div className="summary-card-value">
                ₹{dailyReport?.totalEarnings?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
            <div className="summary-card">
              <div className="summary-card-label">Cash</div>
              <div className="summary-card-value">
                ₹{dailyReport?.cashTotal?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
            <div className="summary-card">
              <div className="summary-card-label">UPI</div>
              <div className="summary-card-value">
                ₹{dailyReport?.upiTotal?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
            <div className="summary-card">
              <div className="summary-card-label">Total Bills</div>
              <div className="summary-card-value">
                {dailyReport?.totalBills || '0'}
              </div>
            </div>
          </div>
        </section>

        {/* Employee Performance Section */}
        <section className="admin-dashboard-section">
          <h2>Employee Performance</h2>
          {employeeSummary.length === 0 ? (
            <div className="admin-dashboard-empty">
              No employee data available
            </div>
          ) : (
            <div className="employee-table-container">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Customers Served</th>
                    <th>Services</th>
                    <th>Amount Earned</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeSummary.map((item, index) => (
                    <tr key={item.employee?.id || index}>
                      <td>{item.employee?.name || 'N/A'}</td>
                      <td>{item.customerCount || '0'}</td>
                      <td>{item.totalServices || '0'}</td>
                      <td>₹{item.totalRevenue?.toLocaleString('en-IN') || '0'}</td>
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

export default AdminDashboard
