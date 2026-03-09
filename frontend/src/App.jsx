import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import FloatingButtons from './components/FloatingButtons'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import Reviews from './pages/Reviews'
import AdminLogin from './pages/AdminLogin'
import DashboardLayout from './pages/dashboard/DashboardLayout'
import DashboardHome from './pages/dashboard/DashboardHome'
import AdminDashboard from './pages/AdminDashboard'
import AddCustomer from './pages/dashboard/AddCustomer'
import DailyRecords from './pages/dashboard/DailyRecords'
import DailyReports from './pages/dashboard/DailyReports'
import EmployeeReport from './pages/dashboard/EmployeeReport'
import AdminServices from './pages/dashboard/AdminServices'
import Packages from './pages/dashboard/Packages'
import AdminEmployees from './pages/dashboard/AdminEmployees'
import BillDetails from './pages/dashboard/BillDetails'
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes with navbar and footer */}
        <Route path="/*" element={
          <div className="app">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/reviews" element={<Reviews />} />
              </Routes>
            </main>
            <FloatingButtons />
            <Footer />
          </div>
        } />

        {/* Admin routes without navbar/footer */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="customers" element={<AddCustomer />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="packages" element={<Packages />} />
          <Route path="employees" element={<AdminEmployees />} />
          <Route path="daily-records" element={<DailyRecords />} />
          <Route path="daily-reports" element={<DailyReports />} />
          <Route path="bill/:billId" element={<BillDetails />} />
          <Route path="employee-report" element={<EmployeeReport />} />
        </Route>

        {/* Employee routes without navbar/footer */}
        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute allowedRoles={['employee']}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
