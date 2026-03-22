import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Spinner from 'react-bootstrap/Spinner';
import Signup from './components/Signup';
import Signin from './components/Signin';
import Addproduct from './components/Addproduct';
import Getproduct from './components/Getproduct';
import Makepayment from './components/Makepayment';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import Cardpayment from './components/Cardpayment';


function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [cartCount, setCartCount] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]').length)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [sessionWarning, setSessionWarning] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutMessage, setLogoutMessage] = useState('')

  useEffect(() => {
    const onUserUpdated = () => setUser(JSON.parse(localStorage.getItem('user') || 'null'))
    const onCartUpdated = () => setCartCount(JSON.parse(localStorage.getItem('cart') || '[]').length)

    window.addEventListener('userUpdated', onUserUpdated)
    window.addEventListener('cartUpdated', onCartUpdated)

    return () => {
      window.removeEventListener('userUpdated', onUserUpdated)
      window.removeEventListener('cartUpdated', onCartUpdated)
    }
  }, [])

  useEffect(() => {
    const checkSession = () => {
      const storedUser = JSON.parse(localStorage.getItem('user') || 'null')
      if (storedUser && storedUser.expiresAt && Date.now() > storedUser.expiresAt) {
        localStorage.removeItem('user')
        window.dispatchEvent(new Event('userUpdated'))
        setSessionWarning('Your session has expired. Please sign in again.')
      }
    }
    checkSession()
    const interval = setInterval(checkSession, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    if (window.confirm('Do you really want to log out?')) {
      setIsLoggingOut(true)
      setLogoutMessage('Logging out...')

      // Simulate logout processing
      await new Promise(resolve => setTimeout(resolve, 1500))

      localStorage.removeItem('user')
      setShowProfileMenu(false)
      setLogoutMessage('Successfully Logged out')

      // Show success message briefly before refresh
      await new Promise(resolve => setTimeout(resolve, 1200))

      setIsLoggingOut(false)
      setLogoutMessage('')
      window.dispatchEvent(new Event('userUpdated'))
    }
  }

  const isAdmin = user?.role === 'admin'
  const displayName = user?.username || (user?.email ? user.email.split('@')[0] : 'Artist')
  const expiresAt = user?.expiresAt ? new Date(user.expiresAt).toLocaleString() : null

  return (
    <BrowserRouter>
      <div className="App">
        {isLoggingOut && (
          <div className="loader-overlay">
            <Spinner animation="grow" variant="success" />
            <p className="loader-text">{logoutMessage}</p>
          </div>
        )}
        <header className="app-header">
          <div className="header-main">
            <div className="brand-block">
              <img src="/vault-of-pixels-logo.svg" alt="Vault of Pixels logo" className="brand-logo" />
              <div>
                <h1 className='brand-title'>VAULT OF PIXELS</h1>
                <p className='subtitle'>Digital Art Marketplace</p>
              </div>
            </div>
            <div className='header-right'>
              {sessionWarning && <div className='alert alert-warning mb-2'>{sessionWarning}</div>}
              <div className='user-track'>
                {user ? (
                  <>
                    <div className='profile-chip'>
                      <span className='profile-name'>Hi, <b>{displayName}</b></span>
                      <button className='btn btn-sm btn-secondary ms-2' onClick={() => setShowProfileMenu((prev) => !prev)}>Profile ▾</button>
                    </div>
                    {showProfileMenu && (
                      <div className='profile-dropdown card shadow'>
                        <div><strong>{displayName}</strong></div>
                        <div>{user.email}</div>
                        {expiresAt && <div className='small text-muted'>Expires: {expiresAt}</div>}
                        <hr />
                        <button className='btn btn-sm btn-outline-danger w-100' onClick={handleLogout}>Logout</button>
                      </div>
                    )}
                  </>
                ) : (
                  <span>Not logged in</span>
                )}
              </div>
              <nav className='header-nav'>
                <Link to="/" className='navlinks'>All Art</Link>
                {isAdmin && <Link to="/addproduct" className='navlinks'>Sell Art</Link>}
                {user && <Link to="/cart" className='navlinks'>Cart ({cartCount})</Link>}
                {!user && <Link to="/signin" className='navlinks'>Signin</Link>}
                {!user && <Link to="/signup" className='navlinks'>Signup</Link>}
              </nav>
            </div>
          </div>
        </header>
        <main className='app-main'>
          <Routes>
            <Route path='/signup' element={<Signup />} />
            <Route path='/signin' element={<Signin />} />
            <Route path='/addproduct' element={<Addproduct />} />
            <Route path='/' element={<Getproduct />} />
            <Route path='/makepayment' element={<Makepayment />} />
            <Route path='/cart' element={<Cart />} />
            <Route path='/checkout' element={<Checkout />} />
            <Route path='/cardpayment' element={<Cardpayment />} />
          </Routes>
        </main>
        <footer className='site-footer'>
          <div className='footer-grid'>
            <div>
              <h4>Vault of Pixels</h4>
              <p>Premium digital art marketplace. Shop, sell, and collect unique pieces.</p>
            </div>
            <div>
              <h5>Quick links</h5>
              <ul>
                <li><Link to='/'>Home</Link></li>
                <li><Link to='/addproduct'>Sell Art</Link></li>
                <li><Link to='/cart'>Cart</Link></li>
              </ul>
            </div>
            <div>
              <h5>Support</h5>
              <ul>
                <li>Email: support@vaultpixels.com</li>
                <li>Phone: +254 725077631</li>
                <li>FAQ</li>
              </ul>
            </div>
            <div>
              <h5>Stay updated</h5>
              <p>Join our newsletter for latest drops and digital artist features.</p>
              <input className='form-control' placeholder='Enter email' />
              <button className='btn btn-primary mt-2'>Subscribe</button>
            </div>
          </div>
          <div className='footer-bottom'>
            <p>© {new Date().getFullYear()} Vault of Pixels. All rights reserved.</p>
            <div className='footer-links'><Link to='/'>Privacy</Link> <Link to='/'>Terms</Link></div>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
