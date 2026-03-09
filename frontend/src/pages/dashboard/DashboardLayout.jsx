import { useState } from 'react'
import { Outlet, useNavigate, NavLink } from 'react-router-dom'
import './DashboardLayout.css'

const DashboardLayout = () => {
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/admin/login')
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h1 className="salon-name">Sarathe International Parlour</h1>
          <button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {isSidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            end
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">🏠</span>
            {isSidebarOpen && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/services"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">✂️</span>
            {isSidebarOpen && <span>Services</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/packages"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">🎁</span>
            {isSidebarOpen && <span>Packages & Offers</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/employees"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">👥</span>
            {isSidebarOpen && <span>Employees</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/customers"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">👤</span>
            {isSidebarOpen && <span>Add Customer</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/daily-records"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">📊</span>
            {isSidebarOpen && <span>Daily Records</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/daily-reports"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">📋</span>
            {isSidebarOpen && <span>Daily Reports</span>}
          </NavLink>

          <NavLink
            to="/admin/dashboard/employee-report"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">📈</span>
            {isSidebarOpen && <span>Employee Report</span>}
          </NavLink>

          <button
            onClick={handleLogout}
            className="sidebar-link sidebar-logout"
          >
            <span className="sidebar-icon">🚪</span>
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
