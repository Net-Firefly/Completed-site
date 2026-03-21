import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import axios from 'axios'
import Spinner from 'react-bootstrap/Spinner';

const Makepayment = () => {
  const { product, checkout } = useLocation().state || {}
  const [phone, setPhone] = useState(checkout?.paymentData?.mpesaPhone || "")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState("")
  const img_url = "https://fernandochatu.alwaysdata.net/static/images/"

  const amount = product?.product_cost || checkout?.total || 0

  // function to make payment
  const submit = async (e) => {
    // preventing the default reload behaviour
    e.preventDefault()
    if (!phone || !/^254\d{9}$/.test(phone)) {
      setError('Please enter a valid MPESA phone number (254XXXXXXXXX).')
      return
    }
    setLoading(true)
    setLoadingMessage("Processing payment request...")
    const data = new FormData()
    data.append("phone", phone)
    data.append("amount", amount)
    // connecting to the backend
    try {
      await axios.post("https://fernandochatu.alwaysdata.net/api/mpesa_payment", data)
      setMessage("Please complete payment on your phone")
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
      setLoadingMessage("")
    }
  }
  return (
    <div className='row'>
      <h1>Make payment - Lipa na MPESA</h1>
      {/* binding the product info to the make payment page */}
      <div className='col-md-12 justify content center mb-6'>
        <img src={img_url + product.product_photo} alt="" className='product_img' />
        <div className='card shadow'>
          <div className='card-body'>
            <h5>{product?.product_name || 'Vault of Pixels'} </h5>
            <p>{product?.product_description || checkout?.details?.name || 'Complete MPESA payment details.'}</p>
            <p>Ksh {amount}</p>
            <form onSubmit={submit}>
              {(loading || loadingMessage) && (
                <div className="loader-overlay">
                  <Spinner animation="grow" variant="success" />
                  <p className="loader-text">{loadingMessage || "Please wait..."}</p>
                </div>
              )}
              {message && <div className='alert alert-success'>{message}</div>}
              {error && <div className='alert alert-danger'>{error}</div>}
              <label>MPESA Phone</label>
              <input type="tel" placeholder='254XXXXXXXXX' value={phone} onChange={(e) => setPhone(e.target.value)} required className='form-control mb-2' />
              <label>Amount</label>
              <input className='form-control mb-2' value={`Ksh ${amount}`} disabled />
              <button type='submit' className='btn btn-success'>Make Payment</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Makepayment
