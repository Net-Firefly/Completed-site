import axios from 'axios'
import React, { useRef, useState } from 'react'
import Spinner from 'react-bootstrap/Spinner';

const Addproduct = () => {
  const photoInputRef = useRef(null)
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const isAdmin = user?.role === 'admin'

  // creating states
  const [productName, setProductName] = useState("")
  const [description, setDescription] = useState("")
  const [cost, setCost] = useState("")
  const [photo, setPhoto] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // function to submit data to the database
  const submit = async (e) => {

    // prevent default reloading behaviour of the form
    e.preventDefault()
    setLoading(true)
    setLoadingMessage("Adding product...")
    try {
      const data = new FormData()
      data.append("product_name", productName)
      data.append("product_description", description)
      data.append("product_cost", cost)
      data.append("product_photo", photo)

      const response = await axios.post("https://fernandochatu.alwaysdata.net/api/add_product", data)
      setSuccess(response.data.Message)

      // clearing inputs
      setProductName("")
      setDescription("")
      setCost("")
      setPhoto("")
      if (photoInputRef.current) {
        photoInputRef.current.value = ''
      }

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
      setLoadingMessage("")
    }
  }

  if (!isAdmin) {
    return (
      <div className='row mt-4 justify-content-center'>
        <div className='col-md-6 card shadow p-4 text-center'>
          <h2>Admin Only</h2>
          <p className='text-warning'>Only an admin user can add or edit products.</p>
          <p>Use <strong>admin1234@gmail.com</strong> / <strong>admin</strong> to sign in as admin.</p>
        </div>
      </div>
    )
  }

  return (
    <div className='row mt-4 justify-content-center'>
      <div className='col-md-6 card shadow p-4'>
        <h2>Add Product</h2>
        <form onSubmit={submit}>
          {error && <div className='alert alert-danger'>{error}</div>}
          {(loading || loadingMessage) && (
            <div className="loader-overlay">
              <Spinner animation="grow" variant="success" />
              <p className="loader-text">{loadingMessage || "Processing..."}</p>
            </div>
          )}
          {success && <div className='alert alert-success'>{success}</div>}
          <label>Product Name</label>
          <input type="text" className='form-control' value={productName} onChange={(e) => setProductName(e.target.value)} required /><br />
          <label>Description</label><br />
          <textarea className='form-control' value={description} onChange={(e) => setDescription(e.target.value)} required></textarea>
          <label>Cost (Ksh)</label><br />
          <input type="number" className='form-control' value={cost} onChange={(e) => setCost(e.target.value)} required /><br />
          <label>Product Photo</label><br />
          <input type="file" ref={photoInputRef} className='form-control' accept='image/*' onChange={(e) => setPhoto(e.target.files[0])} required /><br />
          <button type='submit' className='btn btn-primary form-control'>Add Product</button>
        </form>
      </div>
    </div>
  )
}

export default Addproduct
