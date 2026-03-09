import { useState, useEffect } from 'react'
import api from '../../services/api.js'
import './DashboardHome.css'

const DashboardHome = () => {
  const [todaySummary, setTodaySummary] = useState(null)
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

      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0]

      // Fetch today's summary and employee summary in parallel
      const [summaryResponse, employeeResponse] = await Promise.all([
        api.get('/reports/today-summary'),
        api.get(`/reports/employee-summary?date=${today}`)
      ])

      setTodaySummary(summaryResponse.data)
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
      <div className="dashboard-home">
        <div className="loading">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div className="dashboard-home">
      <div className="page-header">
        <h1>Dashboard Overview</h1>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-cards-grid">
        <div className="summary-card">
          <div className="summary-card-icon">👥</div>
          <div className="summary-card-content">
            <div className="summary-card-label">Today's Customers</div>
            <div className="summary-card-value">
              {todaySummary?.totalCustomers || 0}
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-icon">💰</div>
          <div className="summary-card-content">
            <div className="summary-card-label">Today's Earnings</div>
            <div className="summary-card-value">
              ₹{(todaySummary?.totalEarnings || 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-icon">💵</div>
          <div className="summary-card-content">
            <div className="summary-card-label">Cash Payments</div>
            <div className="summary-card-value">
              ₹{(todaySummary?.cashTotal || 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-icon">📱</div>
          <div className="summary-card-content">
            <div className="summary-card-label">UPI Payments</div>
            <div className="summary-card-value">
              ₹{(todaySummary?.upiTotal || 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Top Employees Section */}
      <section className="top-employees-section">
        <h2>Top Employees Today</h2>
        
        {employeeSummary.length === 0 ? (
          <div className="empty-state">
            <p>No employee data available for today.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Services Done</th>
                  <th>Amount Generated</th>
                </tr>
              </thead>
              <tbody>
                {employeeSummary.map((item, index) => (
                  <tr key={item.employee?.id || index}>
                    <td className="employee-name">
                      {item.employee?.name || 'N/A'}
                    </td>
                    <td className="text-center">
                      {item.totalServices || '0'}
                    </td>
                    <td className="amount-cell">
                      ₹{(item.totalRevenue || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
              {employeeSummary.length > 0 && (
                <tfoot>
                  <tr>
                    <td colSpan="2" className="total-label">Total Revenue</td>
                    <td className="total-amount">
                      ₹{employeeSummary.reduce((sum, item) => sum + (item.totalRevenue || 0), 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default DashboardHome
