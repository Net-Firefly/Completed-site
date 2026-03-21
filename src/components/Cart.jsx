import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const Cart = () => {
    const [error, setError] = useState("")
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const navigate = useNavigate()
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const total = cart.reduce((acc, item) => acc + Number(item.product_cost || 0), 0)

    const clearCart = () => {
        localStorage.setItem('cart', '[]')
        window.dispatchEvent(new Event('cartUpdated'))
    }

    const handleCheckout = () => {
        if (!user) {
            setError('Please sign in first to checkout.')
            return
        }
        navigate('/checkout')
    }

    return (
        <div className='row mt-4'>
            <div className='col-md-10 offset-md-1'>
                <div className='card shadow p-3'>
                    <div className='d-flex justify-content-between align-items-start mb-3'>
                        <div>
                            <h2>Cart - Vault of Pixels</h2>
                            <p className='text-muted'>Your selected digital artworks</p>
                        </div>
                        <div className='d-flex gap-2'>
                            <Link to='/' className='btn btn-outline-light'>Continue shopping</Link>
                            <button className='btn btn-danger' onClick={clearCart}>Clear cart</button>
                        </div>
                    </div>
                    {error && <div className='alert alert-danger'>{error}</div>}
                    {cart.length === 0 ? (
                        <div>
                            <p>Your cart is empty.</p>
                            <Link to='/' className='btn btn-primary'>Browse art</Link>
                        </div>
                    ) : (
                        <>
                            {cart.map((item, idx) => (
                                <div key={idx} className='cart-item p-2 mb-2 border rounded'>
                                    <div className='d-flex justify-content-between align-items-center'>
                                        <div>
                                            <h5>{item.product_name}</h5>
                                            <p className='mb-0'>Ksh {item.product_cost}</p>
                                        </div>
                                        <img src={item.photo} alt={item.product_name} className='cart-img' />
                                    </div>
                                </div>
                            ))}
                            <div className='text-end mt-2'>
                                <h5>Total: Ksh {total}</h5>
                                <button className='btn btn-primary mt-3' onClick={handleCheckout}>Checkout</button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Cart