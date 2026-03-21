import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Checkout = () => {
    const [step, setStep] = useState(1)
    const [paymentMethod, setPaymentMethod] = useState('mpesa')
    const [details, setDetails] = useState({ name: '', email: '' })
    const [shipping, setShipping] = useState({ address: '', city: '', zip: '' })
    const [paymentData, setPaymentData] = useState({ mpesaPhone: '', cardNumber: '', expiry: '', cvv: '' })
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const total = cart.reduce((acc, item) => acc + Number(item.product_cost || 0), 0)

    const nextStep = () => {
        setError('')
        if (step === 1) {
            setStep(2)
            return
        }
        if (step === 2) {
            if (!details.name || !details.email) {
                setError('Please fill name and email.')
                return
            }
            setStep(3)
            return
        }
        if (step === 3) {
            if (!shipping.address || !shipping.city || !shipping.zip) {
                setError('Please fill shipping address.')
                return
            }
            if (paymentMethod === 'mpesa') {
                if (!paymentData.mpesaPhone) {
                    setError('Please enter your MPESA phone number.')
                    return
                }
            } else {
                if (!paymentData.cardNumber || !paymentData.expiry || !paymentData.cvv) {
                    setError('Please fill card number, expiry, and CVV.')
                    return
                }
            }
            const payload = {
                paymentMethod,
                details,
                shipping,
                paymentData,
                total,
                cart,
            }
            if (paymentMethod === 'mpesa') {
                navigate('/makepayment', { state: { checkout: payload, product: cart[0] } })
            } else {
                navigate('/cardpayment', { state: { checkout: payload } })
            }
        }
    }

    return (
        <div className='row mt-4'>
            <div className='col-md-8 offset-md-2'>
                <div className='card shadow p-3'>
                    <h2>Checkout</h2>
                    <p>Total amount: Ksh {total}</p>
                    <div className='mb-3'>
                        <div className={step === 1 ? 'text-primary' : 'text-muted'}><b>Step 1:</b> Payment method</div>
                        <div className={step === 2 ? 'text-primary' : 'text-muted'}><b>Step 2:</b> Contact details</div>
                        <div className={step === 3 ? 'text-primary' : 'text-muted'}><b>Step 3:</b> Shipping address</div>
                    </div>
                    {error && <div className='alert alert-danger'>{error}</div>}

                    {step === 1 && (
                        <div>
                            <div className='form-check'>
                                <input className='form-check-input' type='radio' id='mpesa' checked={paymentMethod === 'mpesa'} onChange={() => setPaymentMethod('mpesa')} />
                                <label className='form-check-label' htmlFor='mpesa'>M-PESA</label>
                            </div>
                            <div className='form-check'>
                                <input className='form-check-input' type='radio' id='card' checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                                <label className='form-check-label' htmlFor='card'>Card</label>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <input className='form-control mb-2' placeholder='Full name' value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
                            <input className='form-control' placeholder='Email address' value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} />
                        </div>
                    )}

                    {step === 3 && (
                        <div>
                            <input className='form-control mb-2' placeholder='Shipping address' value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} />
                            <input className='form-control mb-2' placeholder='City' value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
                            <input className='form-control mb-2' placeholder='ZIP / postal code' value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} />
                            {paymentMethod === 'mpesa' && (
                                <input className='form-control mb-2' placeholder='MPESA phone (254... )' value={paymentData.mpesaPhone} onChange={(e) => setPaymentData((prev) => ({ ...prev, mpesaPhone: e.target.value }))} />
                            )}
                            {paymentMethod === 'card' && (
                                <>
                                    <input className='form-control mb-2' placeholder='Card number' value={paymentData.cardNumber} onChange={(e) => setPaymentData((prev) => ({ ...prev, cardNumber: e.target.value }))} />
                                    <input className='form-control mb-2' placeholder='Expiry MM/YY' value={paymentData.expiry} onChange={(e) => setPaymentData((prev) => ({ ...prev, expiry: e.target.value }))} />
                                    <input className='form-control mb-2' placeholder='CVV' value={paymentData.cvv} onChange={(e) => setPaymentData((prev) => ({ ...prev, cvv: e.target.value }))} />
                                </>
                            )}
                        </div>
                    )}

                    <div className='mt-3 d-flex justify-content-between'>
                        <button className='btn btn-secondary' onClick={() => navigate('/')}>
                            Cancel
                        </button>
                        <button className='btn btn-primary' onClick={nextStep}>{step < 3 ? 'Continue' : 'Complete purchase'}</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Checkout