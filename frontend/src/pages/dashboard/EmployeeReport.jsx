import { useState, useEffect } from 'react'
import api from '../../services/api.js'
import './EmployeeReport.css'

const EmployeeReport = () => {
  const [employeeSummary, setEmployeeSummary] = useState([])
  const [employeesList, setEmployeesList] = useState([])
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Modal states
  const [showCustomerModal, setShowCustomerModal] = useState(false)
  const [customersList, setCustomersList] = useState([])
  const [modalLoading, setModalLoading] = useState(false)
  const [modalEmployeeId, setModalEmployeeId] = useState(null)

  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [customerDetails, setCustomerDetails] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  useEffect(() => {
    fetchEmployeesList()
    fetchEmployeeReport()
  }, [])

  const fetchEmployeesList = async () => {
    try {
      const response = await api.get('/employees')
      setEmployeesList(response.data)
    } catch (err) {
      console.error('Failed to load employees list:', err)
    }
  }

  const fetchEmployeeReport = async () => {
    try {
      setLoading(true)
      setError('')

      let url = '/reports/employee-summary'
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      if (selectedEmployeeId) params.append('employeeId', selectedEmployeeId)
      if (params.toString()) url += `?${params.toString()}`

      const response = await api.get(url)
      setEmployeeSummary(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load employee report'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = (e) => {
    e.preventDefault()
    fetchEmployeeReport()
  }

  const handleReset = () => {
    setStartDate('')
    setEndDate('')
    setSelectedEmployeeId('')
    setTimeout(() => {
      fetchEmployeeReport()
    }, 100)
  }

  const openCustomerModal = async (employeeId) => {
    try {
      setModalEmployeeId(employeeId);
      setModalLoading(true);
      setShowCustomerModal(true);

      let url = `/reports/employee/customers?employeeId=${employeeId}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;

      const response = await api.get(url);
      setCustomersList(response.data);
    } catch (err) {
      console.error('Failed to load customers for employee:', err);
    } finally {
      setModalLoading(false);
    }
  }

  const closeCustomerModal = () => {
    setShowCustomerModal(false);
    setCustomersList([]);
    setModalEmployeeId(null);
  }

  const openDetailsModal = async (customerId, customerName, employeeId) => {
    try {
      setSelectedCustomer({ id: customerId, name: customerName, employeeId });
      setDetailsLoading(true);
      setShowDetailsModal(true);

      let url = `/reports/employee/customer-details?employeeId=${employeeId}&customerName=${encodeURIComponent(customerName)}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;

      const response = await api.get(url);
      setCustomerDetails(response.data);
    } catch (err) {
      console.error('Failed to load customer details:', err);
    } finally {
      setDetailsLoading(false);
    }
  }

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setCustomerDetails([]);
    setSelectedCustomer(null);
  }

  if (loading) {
    return (
      <div className="employee-report-page">
        <div className="loading">Loading employee report...</div>
      </div>
    )
  }

  return (
    <div className="employee-report-page">
      <div className="page-header">
        <h1>Employee Report</h1>
      </div>

      {/* Date Filter */}
      <div className="report-filters">
        <form onSubmit={handleFilter} className="filter-form">
          <div className="filter-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="endDate">End Date</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="employee">Select Employee</label>
            <select
              id="employee"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="">All Employees</option>
              {employeesList.map(emp => (
                <option key={emp._id} value={emp._id}>{emp.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">
              Apply Filter
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="employee-report-content">
        {employeeSummary.length === 0 ? (
          <div className="empty-state">
            <p>No employee data available for the selected period.</p>
          </div>
        ) : (
          <div className="report-table-container">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Position</th>
                  <th>Customers Served</th>
                  <th>Total Services</th>
                  <th>Service Types</th>
                  <th>Amount Earned</th>
                </tr>
              </thead>
              <tbody>
                {employeeSummary.map((item, index) => (
                  <tr key={item.employee?.id || index}>
                    <td className="employee-name">
                      {item.employee?.name || 'N/A'}
                    </td>
                    <td>{item.employee?.position || '-'}</td>
                    <td
                      className="text-center clickable-metric"
                      onClick={() => item.employee?.id && openCustomerModal(item.employee.id)}
                      title="Click to view customer details"
                    >
                      <span className="metric-badge">{item.customerCount || '0'}</span>
                    </td>
                    <td className="text-center">{item.totalServices || '0'}</td>
                    <td className="text-center">{item.uniqueServiceTypes || '0'}</td>
                    <td className="amount-cell">
                      ₹{item.totalRevenue?.toLocaleString('en-IN') || '0'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="5" className="total-label">Total Revenue</td>
                  <td className="total-amount">
                    ₹{employeeSummary.reduce((sum, item) => sum + (item.totalRevenue || 0), 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Drill-down Modal 1: Customer List */}
      {showCustomerModal && (
        <div className="print-modal-overlay">
          <div className="print-modal-content drilldown-modal">
            <div className="print-modal-header">
              <h3>Customers Served Details</h3>
              <button className="close-btn" onClick={closeCustomerModal}>&times;</button>
            </div>
            <div className="print-modal-body drilldown-body">
              {modalLoading ? (
                <div className="loading">Loading customers...</div>
              ) : customersList.length === 0 ? (
                <p>No customers found for this period.</p>
              ) : (
                <div className="report-table-container">
                  <table className="report-table drilldown-table">
                    <thead>
                      <tr>
                        <th>Customer Name</th>
                        <th>Phone</th>
                        <th>Total Services Taken</th>
                        <th>Total Amount Paid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customersList.map((cust, idx) => (
                        <tr
                          key={cust.customerId || idx}
                          onClick={() => openDetailsModal(cust.customerId, cust.customerName, modalEmployeeId || selectedEmployeeId)}
                          style={{ cursor: 'pointer' }}
                          title="Click to view individual services"
                        >
                          <td>{cust.customerName || 'Walk-in'}</td>
                          <td>{cust.customerPhone || '-'}</td>
                          <td className="text-center">{cust.totalServicesTaken}</td>
                          <td className="amount-cell">₹{cust.totalAmountPaid?.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="print-modal-actions">
              <button className="btn btn-secondary" onClick={closeCustomerModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Drill-down Modal 2: Customer Services Details */}
      {showDetailsModal && (
        <div className="print-modal-overlay sub-modal-overlay">
          <div className="print-modal-content drilldown-modal">
            <div className="print-modal-header">
              <h3>Service Details: {selectedCustomer?.name || 'Customer'}</h3>
              <button className="close-btn" onClick={closeDetailsModal}>&times;</button>
            </div>
            <div className="print-modal-body drilldown-body">
              {detailsLoading ? (
                <div className="loading">Loading details...</div>
              ) : customerDetails.length === 0 ? (
                <p>No service details found.</p>
              ) : (
                <div className="report-table-container">
                  <table className="report-table drilldown-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Service Name</th>
                        <th>Payment Mode</th>
                        <th>Bill Reference</th>
                        <th>Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerDetails.map((detail, idx) => (
                        <tr key={idx}>
                          <td>{new Date(detail.date).toLocaleDateString()}</td>
                          <td>{detail.serviceName}</td>
                          <td className="capitalize">{detail.paymentMode}</td>
                          <td>{detail.billNumber}</td>
                          <td className="amount-cell">₹{detail.servicePrice?.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="print-modal-actions">
              <button className="btn btn-secondary" onClick={closeDetailsModal}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default EmployeeReport
