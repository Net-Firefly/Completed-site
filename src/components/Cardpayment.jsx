import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const Cardpayment = () => {
    const { checkout } = useLocation().state || {}
    const navigate = useNavigate()
    const [card, setCard] = useState('')
    const [expiry, setExpiry] = useState('')
    const [cvv, setCvv] = useState('')
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    const submit = (e) => {
        e.preventDefault()
        if (!card || !expiry || !cvv) {
            setError('Please fill card details.')
            return
        }
        if (card.replace(/\s+/g, '').length < 12) {
            setError('Please enter a valid card number.')
            return
        }
        localStorage.setItem('cart', '[]')
        setSuccess(true)
    }

    if (success) {
        return (
            <div className='row mt-4'>
                <div className='col-md-8 offset-md-2'>
                    <div className='card shadow p-5 text-center'>
                        <div style={{ fontSize: '4rem', color: '#22c55e' }}>✓</div>
                        <h2>Purchase made successfully</h2>
                        <p className='text-muted'>Your card payment is complete.</p>
                        <button className='btn btn-primary mt-2' onClick={() => navigate('/')}>Back to gallery</button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className='row mt-4'>
            <div className='col-md-6 offset-md-3'>
                <div className='card shadow p-3'>
                    <h2>Card Payment</h2>
                    <p>Pay Ksh {checkout?.total ?? '0'} using card details.</p>
                    {error && <div className='alert alert-danger'>{error}</div>}
                    <form onSubmit={submit}>
                        <input className='form-control mb-2' placeholder='Card number' value={card} onChange={(e) => setCard(e.target.value)} required />
                        <input className='form-control mb-2' placeholder='Expiry MM/YY' value={expiry} onChange={(e) => setExpiry(e.target.value)} required />
                        <input className='form-control mb-2' placeholder='CVV' type='password' value={cvv} onChange={(e) => setCvv(e.target.value)} required />
                        <button className='btn btn-success w-100' type='submit'>Pay now</button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Cardpayment