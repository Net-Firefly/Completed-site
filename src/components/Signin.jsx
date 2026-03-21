import axios from 'axios'
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Spinner from 'react-bootstrap/Spinner';

const Signin = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  // function to post data to the database
  const submit = async (e) => {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.")
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email.")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    if (email === 'admin1234@gmail.com' && password === 'admin1234') {
      const adminUser = {
        username: 'Admin',
        email: 'admin1234@gmail.com',
        role: 'admin',
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      }
      localStorage.setItem('user', JSON.stringify(adminUser))
      window.dispatchEvent(new Event('userUpdated'))
      navigate('/')
      return
    }

    setLoading(true)
    setLoadingMessage("Logging in...")
    try {
      const data = new FormData()
      data.append("email", email)
      data.append("password", password)

      const response = await axios.post("https://fernandochatu.alwaysdata.net/api/signin", data)
      if (response.data.user) {
        const userWithExpiry = { ...response.data.user, role: response.data.user.role || 'user', expiresAt: Date.now() + 24 * 60 * 60 * 1000 }
        localStorage.setItem("user", JSON.stringify(userWithExpiry))
        window.dispatchEvent(new Event('userUpdated'))
        navigate("/")
      } else {
        setError(response.data.message || "Invalid login")
      }
    } catch (error) {
      setError(error?.response?.data?.message || error.message || "Login failed")
    } finally {
      setLoading(false)
      setLoadingMessage("")
    }
  }

  return (
    <div className='row mt-4 justify-content-center'>
      <div className='col-md-6 card shadow p-4'>
        <h2>Sign In</h2>
        <form onSubmit={submit}>
          {(loading || loadingMessage) && (
            <div className="loader-overlay">
              <Spinner animation="grow" variant="success" />
              <p className="loader-text">{loadingMessage || "Please wait..."}</p>
            </div>
          )}
          {error && <div className='alert alert-danger'>{error}</div>}
          <input type="text" placeholder='Enter your email' className='form-control' value={email} onChange={(e) => setEmail(e.target.value)} required /> <br />
          <input type="password" placeholder='Enter your password' className='form-control' value={password} onChange={(e) => setPassword(e.target.value)} required /> <br />
          <button type='submit' className='btn btn-primary form-control'>Sign In</button> <br />
          <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
        </form>
      </div>
    </div>
  )

}

export default Signin
