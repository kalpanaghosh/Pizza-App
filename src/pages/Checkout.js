import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ButtonSpinner } from '../components/Loading';
import { showPaymentSuccessToast, showErrorToast, showLoadingToast, updateToast } from '../utils/toast';
import './Checkout.css';

function Checkout({ cart, cartTotal, clearCart }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10 digits';
    }
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits';
    }
    return newErrors;
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showErrorToast('Please fill all required fields correctly');
      return;
    }

    setLoading(true);
    const toastId = showLoadingToast('Initializing payment...');
    
    try {
      const { data } = await axios.post(
        'http://localhost:5001/api/payment/create-order',
        { amount: cartTotal }
      );

      updateToast(toastId, 'success', 'Opening payment gateway...');

      const options = {
        key: 'rzp_test_Seesnc4JlP96R2',
        amount: data.amount,
        currency: data.currency,
        name: 'PizzaHub',
        description: 'Pizza Order',
        order_id: data.id,
        handler: async (response) => {
          try {
            if (!response || !response.razorpay_payment_id) {
              showErrorToast('Payment validation failed. Please try again.');
              return;
            }

            const savedOrderResponse = await axios.post('http://localhost:5001/api/orders', {
              items: cart.map(item => ({
                ...(item.isCustom ? {} : { pizza: item._id }),
                name: item.name || `${item.base} Pizza`,
                price: item.price,
                quantity: item.quantity,
                isCustom: !!item.isCustom,
                customDetails: item.customDetails
              })),
              totalPrice: cartTotal,
              address: `${formData.address}, ${formData.city}, ${formData.pincode}`,
              phone: formData.phone,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentStatus: 'paid'
            }, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });

            if (savedOrderResponse && savedOrderResponse.status === 201) {
              showPaymentSuccessToast();
              clearCart();
              navigate('/order-success', {
                state: {
                  orderId: savedOrderResponse.data._id,
                  itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
                  total: savedOrderResponse.data.totalPrice,
                }
              });
            } else {
              showErrorToast('Order failed to save. Please contact support.');
            }
          } catch (err) {
            console.error('Order error:', err);
            const errMsg = err.response?.data?.message || 'Order failed. Please contact support.';
            showErrorToast(errMsg);
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: '#e63946' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        showErrorToast(response.error.description || 'Payment failed');
      });
      rzp.open();
    } catch (err) {
      console.error('Payment error:', err);
      updateToast(toastId, 'error', 'Payment initialization failed');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <div className="empty-icon">🍕</div>
        <h2>Your cart is empty</h2>
        <p>Add some delicious pizzas to get started!</p>
        <button className="btn-browse-menu" onClick={() => navigate('/')}>
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <button className="btn-back" onClick={() => navigate('/')}>
            ← Back
          </button>
          <h1>Checkout</h1>
        </div>

        <div className="checkout-content">
          {/* Delivery Form */}
          <div className="checkout-form-section">
            <div className="section-card">
              <h2>🚚 Delivery Details</h2>
              <form onSubmit={handlePayment}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className={errors.name ? 'error' : ''}
                    />
                    {errors.name && <span className="error-msg">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className={errors.email ? 'error' : ''}
                    />
                    {errors.email && <span className="error-msg">{errors.email}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    maxLength="10"
                    className={errors.phone ? 'error' : ''}
                  />
                  {errors.phone && <span className="error-msg">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label>Delivery Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House no., Street, Landmark"
                    rows="3"
                    className={errors.address ? 'error' : ''}
                  />
                  {errors.address && <span className="error-msg">{errors.address}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City"
                      className={errors.city ? 'error' : ''}
                    />
                    {errors.city && <span className="error-msg">{errors.city}</span>}
                  </div>

                  <div className="form-group">
                    <label>Pincode *</label>
                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      placeholder="6-digit pincode"
                      maxLength="6"
                      className={errors.pincode ? 'error' : ''}
                    />
                    {errors.pincode && <span className="error-msg">{errors.pincode}</span>}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-payment"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <ButtonSpinner />
                      Processing...
                    </>
                  ) : (
                    <>
                      💳 Proceed to Payment
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary-section">
            <div className="section-card">
              <h2>📋 Order Summary</h2>
              <div className="summary-items">
                {cart.map(item => (
                  <div key={item._id} className="summary-item">
                    <div className="summary-item-icon">🍕</div>
                    <div className="summary-item-details">
                      <h4>{item.name || `${item.base} Pizza`}</h4>
                      <p>Qty: {item.quantity}</p>
                    </div>
                    <div className="summary-item-price">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              <div className="summary-divider"></div>

              <div className="summary-breakdown">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Fee</span>
                  <span className="free-badge">FREE</span>
                </div>
                <div className="summary-row">
                  <span>Taxes (5%)</span>
                  <span>₹{Math.round(cartTotal * 0.05)}</span>
                </div>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total Amount</span>
                <span className="total-amount">₹{Math.round(cartTotal * 1.05)}</span>
              </div>

              <div className="payment-info">
                <div className="info-item">
                  <span className="info-icon">✅</span>
                  <span>Secure Payment</span>
                </div>
                <div className="info-item">
                  <span className="info-icon">🚀</span>
                  <span>30 Min Delivery</span>
                </div>
                <div className="info-item">
                  <span className="info-icon">💯</span>
                  <span>100% Satisfaction</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
