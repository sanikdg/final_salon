import { useState, useEffect } from 'react'
import api from '../../services/api.js'
import './DailyRecords.css'

const DailyRecords = () => {
  const [dailyReport, setDailyReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchDailyReport()
  }, [])

  const fetchDailyReport = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/reports/daily')
      setDailyReport(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load daily records'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value)
    // TODO: Implement date filtering when backend supports it
  }

  if (loading) {
    return (
      <div className="daily-records-page">
        <div className="loading">Loading daily records...</div>
      </div>
    )
  }

  return (
    <div className="daily-records-page">
      <div className="page-header">
        <h1>Daily Records</h1>
        <div className="date-filter">
          <label htmlFor="date">Date:</label>
          <input
            type="date"
            id="date"
            value={selectedDate}
            onChange={handleDateChange}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="daily-records-content">
        <div className="records-cards">
          <div className="record-card">
            <div className="record-card-icon">💰</div>
            <div className="record-card-info">
              <div className="record-card-label">Total Earnings</div>
              <div className="record-card-value">
                ₹{dailyReport?.totalEarnings?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
          </div>

          <div className="record-card">
            <div className="record-card-icon">💵</div>
            <div className="record-card-info">
              <div className="record-card-label">Cash</div>
              <div className="record-card-value">
                ₹{dailyReport?.cashTotal?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
          </div>

          <div className="record-card">
            <div className="record-card-icon">📱</div>
            <div className="record-card-info">
              <div className="record-card-label">UPI</div>
              <div className="record-card-value">
                ₹{dailyReport?.upiTotal?.toLocaleString('en-IN') || '0'}
              </div>
            </div>
          </div>

          <div className="record-card">
            <div className="record-card-icon">📄</div>
            <div className="record-card-info">
              <div className="record-card-label">Total Bills</div>
              <div className="record-card-value">
                {dailyReport?.totalBills || '0'}
              </div>
            </div>
          </div>
        </div>

        <div className="records-breakdown">
          <h2>Payment Breakdown</h2>
          <div className="breakdown-chart">
            <div className="breakdown-item">
              <span className="breakdown-label">Cash</span>
              <div className="breakdown-bar-container">
                <div 
                  className="breakdown-bar cash-bar"
                  style={{
                    width: dailyReport?.totalEarnings > 0 
                      ? `${(dailyReport?.cashTotal / dailyReport?.totalEarnings) * 100}%`
                      : '0%'
                  }}
                ></div>
              </div>
              <span className="breakdown-percentage">
                {dailyReport?.totalEarnings > 0
                  ? `${((dailyReport?.cashTotal / dailyReport?.totalEarnings) * 100).toFixed(1)}%`
                  : '0%'}
              </span>
            </div>

            <div className="breakdown-item">
              <span className="breakdown-label">UPI</span>
              <div className="breakdown-bar-container">
                <div 
                  className="breakdown-bar upi-bar"
                  style={{
                    width: dailyReport?.totalEarnings > 0
                      ? `${(dailyReport?.upiTotal / dailyReport?.totalEarnings) * 100}%`
                      : '0%'
                  }}
                ></div>
              </div>
              <span className="breakdown-percentage">
                {dailyReport?.totalEarnings > 0
                  ? `${((dailyReport?.upiTotal / dailyReport?.totalEarnings) * 100).toFixed(1)}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DailyRecords
