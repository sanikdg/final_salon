import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api.js'
import './AdminLogin.css'

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        username: formData.username,
        password: formData.password
      })

      // Save token and user info to localStorage
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      // Redirect based on role
      if (response.data.user.role === 'admin') {
        navigate('/admin/dashboard')
      } else if (response.data.user.role === 'employee') {
        navigate('/employee/dashboard')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid username or password'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <h1 className="admin-login-title">
          Login
        </h1>
        <p className="admin-login-subtitle">
          Sarathe International Parlour
        </p>

        <form onSubmit={handleSubmit} className="admin-login-form">
          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          <div className="admin-login-field">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              autoComplete="username"
              placeholder="Enter your username"
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="login-credentials">
          <p className="credentials-title">Demo Credentials:</p>
          <div className="credential-item">
            <strong>Admin:</strong> admin / admin123
          </div>
          <div className="credential-item">
            <strong>Employee:</strong> employee / employee123
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
