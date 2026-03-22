import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Spinner from 'react-bootstrap/Spinner';

const Getproduct = () => {
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState("")
  const [error, setError] = useState("")
  const [cartMessage, setCartMessage] = useState("")
  const [products, setProducts] = useState([])
  const [navigating, setNavigating] = useState(false)
  const img_url = "https://fernandochatu.alwaysdata.net/static/images/"
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const loggedIn = Boolean(user)
  const isAdmin = user?.role === 'admin'

  // function to get products from the database
  const getproducts = async () => {
    setLoading(true)
    setLoadingMessage("Loading products...")
    try {
      const response = await axios.get("https://fernandochatu.alwaysdata.net/api/get_product_details")
      setProducts(response.data)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
      setLoadingMessage("")
    }
  }
  useEffect(() => {
    getproducts()
  }, [])

  const addToCart = (product) => {
    const current = JSON.parse(localStorage.getItem('cart') || '[]')
    const item = {
      ...product,
      photo: img_url + product.product_photo,
      product_cost: Number(product.product_cost || 0),
    }
    localStorage.setItem('cart', JSON.stringify([...current, item]))
    window.dispatchEvent(new Event('cartUpdated'))
    setCartMessage(`${product.product_name} added to cart.`)
    setTimeout(() => setCartMessage(''), 1800)
  }



  return (
    <div className='row'>
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <div>
          <h2>Available Art</h2>
          <p className='text-muted, light'>Browse and add your favorite digital creations.</p>
        </div>
        {cartMessage && <div className='alert alert-success py-1 px-2'>{cartMessage}</div>}
      </div>
      {(loading || navigating) && (
        <div className="loader-overlay">
          <Spinner animation="grow" variant="success" />
          <p className="loader-text">{navigating ? "Opening payment page..." : loadingMessage || "Loading..."}</p>
        </div>
      )}
      {error && <div className='alert alert-danger'>{error}</div>}
      {/* mapping all the products to a card */}
      <div className='row'>
        {products.map((product) => {
          return (
            <div className='col-md-3 justify-content-center mb-4' key={product.id || product.product_name}>
              <div className='card shadow'>
                <img src={img_url + product.product_photo} alt={product.product_name} className='product_img' />
                <div className='card-body'>
                  <h5>{product.product_name}</h5>
                  <p>{product.product_description}</p>
                  <p className='fw-bold'>Ksh {product.product_cost}</p>
                  <div className='d-grid gap-2'>
                    <button
                      className='btn btn-dark w-100'
                      onClick={() => {
                        if (!loggedIn) {
                          setError('Please login or sign up to purchase.')
                          return
                        }
                        setNavigating(true)
                        navigate("/makepayment", { state: { product } })
                      }}
                    >
                      Purchase Now
                    </button>
                    {loggedIn && (
                      <button className='btn btn-outline-primary w-100' onClick={() => addToCart(product)}>
                        Add to Cart
                      </button>
                    )}
                    {!loggedIn && (
                      <button className='btn btn-outline-danger w-100' onClick={() => navigate('/signup')}>
                        Sign up or Signin to access cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Getproduct
