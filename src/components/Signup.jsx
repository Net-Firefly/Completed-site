import { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import Spinner from 'react-bootstrap/Spinner';

const Signup = () => {
    // adding the states for each input
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [phone, setPhone] = useState("")
    const [loading, setLoading] = useState(false)
    const [loadingMessage, setLoadingMessage] = useState("")
    const [success, setSuccess] = useState("")
    const [error, setError] = useState("")

    // function to post data in the database
    const submit = async (e) => {
        // preventing the default reloading behaviour of the form
        e.preventDefault()
        setError("")
        setSuccess("")

        if (username.trim().length < 3) {
            setError("Username must be at least 3 characters.")
            return
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email.trim())) {
            setError("Please provide a valid email address.")
            return
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.")
            return
        }
        const phoneRegex = /^[0-9]{9,15}$/
        if (!phoneRegex.test(phone.trim())) {
            setError("Please enter a valid phone number (digits only).")
            return
        }

        setLoading(true)
        setLoadingMessage("Creating your account...")
        try {
            // storing user inputs into data variable
            const data = new FormData()
            data.append("username", username)
            data.append("email", email)
            data.append("password", password)
            data.append("phone", phone)

            // posting the data to the database using the backend api
            const response = await axios.post("https://fernandochatu.alwaysdata.net/api/signup", data)
            setSuccess("Account created successfully. Please sign in.")
            setUsername("")
            setEmail("")
            setPassword("")
            setPhone("")
        } catch (error) {
            setError(error?.response?.data?.message || error.message || "Signup failed")
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }
    return (
        <div className="row mt-4 justify-content-center">
            <div className="col-md-6 card shadow p-4">
                <h2>Sign Up</h2>
                <form onSubmit={submit}>
                    {(loading || loadingMessage) && (
                        <div className="loader-overlay">
                            <Spinner animation="grow" variant="success" />
                            <p className="loader-text">{loadingMessage || "Please wait..."}</p>
                        </div>
                    )}
                    {success && <div className='alert alert-success'>{success}</div>}
                    {error && <div className='alert alert-danger'>{error}</div>}
                    <input type="text" placeholder="Enter your username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required /> <br />

                    <input type="email" placeholder="Enter your Email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required /> <br />

                    <input type="password" placeholder="Enter your password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required /> <br />

                    <input type="tel" placeholder="Enter your phone number" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required /> <br />

                    <button type="submit" className="btn btn-primary">
                        Sign Up
                    </button>
                    <p>Already have an account? <Link to="/signin">Sign In</Link></p>

                </form>
            </div>
        </div>
    )
}

export default Signup
