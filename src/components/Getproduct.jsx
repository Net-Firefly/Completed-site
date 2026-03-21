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
  const [editingProductId, setEditingProductId] = useState(null)
  const [editValues, setEditValues] = useState({ product_name: '', product_description: '', product_cost: '' })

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

  const startEdit = (product) => {
    setEditingProductId(product.id || product.product_name)
    setEditValues({
      product_name: product.product_name,
      product_description: product.product_description,
      product_cost: product.product_cost,
    })
    setError('')
  }

  const saveEdit = async (product) => {
    setError('')
    setCartMessage('')
    if (!editValues.product_name.trim() || !editValues.product_description.trim() || Number(editValues.product_cost) <= 0) {
      setError('All fields are required and cost must be greater than 0.')
      return
    }
    const productId = product.id || product.product_name
    if (!productId) {
      setError('Cannot update this product (missing ID).')
      return
    }
    setLoading(true)
    setLoadingMessage('Saving updates...')
    try {
      const data = new FormData()
      data.append('product_id', productId)
      data.append('product_name', editValues.product_name)
      data.append('product_description', editValues.product_description)
      data.append('product_cost', editValues.product_cost)
      try {
        await axios.post('https://fernandochatu.alwaysdata.net/api/update_product', data)
      } catch (innerErr) {
        if (innerErr?.response?.status === 404) {
          // Try alternate endpoint names commonly used
          await axios.post('https://fernandochatu.alwaysdata.net/api/update_product_details', data)
        } else {
          throw innerErr
        }
      }
      setCartMessage(`${editValues.product_name} updated successfully.`)
    } catch (err) {
      if (err?.response?.status === 404) {
        // fallback local update in case API endpoint doesn't exist
        setCartMessage("Product updated locally (backend endpoint not found).")
      } else {
        setError(err?.response?.data?.message || err.message || 'Could not update product.')
        setLoading(false)
        setLoadingMessage('')
        return
      }
    }

    setProducts((prev) => prev.map((p) => {
      if ((p.id || p.product_name) === productId) {
        return { ...p, ...editValues }
      }
      return p
    }))
    setEditingProductId(null)
    setEditValues({ product_name: '', product_description: '', product_cost: '' })
    setLoading(false)
    setLoadingMessage('')
    setTimeout(() => setCartMessage(''), 1800)
  }

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(`Delete ${product.product_name}?`)
    if (!confirmed) return
    setLoading(true)
    setLoadingMessage('Deleting product...')
    try {
      const data = new FormData()
      data.append('product_id', product.id)
      try {
        await axios.post('https://fernandochatu.alwaysdata.net/api/delete_product', data)
      } catch (innerErr) {
        if (innerErr?.response?.status === 404) {
          await axios.post('https://fernandochatu.alwaysdata.net/api/delete_product_details', data)
        } else {
          throw innerErr
        }
      }
      await getproducts()
      setCartMessage(`${product.product_name} deleted.`)
      setTimeout(() => setCartMessage(''), 1800)
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not delete product.')
    } finally {
      setLoading(false)
      setLoadingMessage('')
    }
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
          const isEditing = editingProductId === (product.id || product.product_name)
          return (
            <div className='col-md-3 justify-content-center mb-4' key={product.id || product.product_name}>
              <div className='card shadow'>
                <img src={img_url + product.product_photo} alt={product.product_name} className='product_img' />
                <div className='card-body'>
                  {isEditing ? (
                    <>
                      <input className='form-control mb-2' value={editValues.product_name} onChange={(e) => setEditValues((prev) => ({ ...prev, product_name: e.target.value }))} />
                      <textarea className='form-control mb-2' value={editValues.product_description} onChange={(e) => setEditValues((prev) => ({ ...prev, product_description: e.target.value }))} />
                      <input className='form-control mb-2' type='number' value={editValues.product_cost} onChange={(e) => setEditValues((prev) => ({ ...prev, product_cost: e.target.value }))} />
                      <div className='d-grid gap-2'>
                        <button type='button' className='btn btn-success btn-sm' onClick={() => saveEdit(product)}>Save</button>
                        <button type='button' className='btn btn-secondary btn-sm' onClick={() => setEditingProductId(null)}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <>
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
                        {isAdmin && (
                          <>
                            <button className='btn btn-outline-warning btn-sm' onClick={() => startEdit(product)}>Edit</button>
                            <button className='btn btn-outline-danger btn-sm' onClick={() => deleteProduct(product)}>Delete</button>
                          </>
                        )}
                      </div>
                    </>
                  )}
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
