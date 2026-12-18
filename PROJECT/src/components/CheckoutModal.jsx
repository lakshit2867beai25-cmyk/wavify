import React, { useState, useEffect } from 'react';
import { validateCheckoutForm } from '../utils/validation';

function CheckoutModal({ plan, billingCycle, defaultName, onClose, onConfirm }) {
  const [method, setMethod] = useState('upi');
  const [billingName, setBillingName] = useState(defaultName || '');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setBillingName(defaultName || '');
  }, [defaultName]);

  if (!plan) return null;

  const monthlyRate =
    billingCycle === 'annual' ? plan.annualMonthlyPrice : plan.monthlyPrice;
  const totalAmount = billingCycle === 'annual' ? monthlyRate * 12 : monthlyRate;

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm({
      method,
      upiId,
      cardNumber,
      expiry,
      cvv,
      billingName,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onConfirm({
        planName: plan.name,
        billingCycle,
        paymentMethod: method.toUpperCase(),
        billingName: billingName.trim(),
      });
    }, 450);
  };

  return (
    <div className="modal-overlay open" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <div className="modal-card">
        <button
          type="button"
          className="auth-close-btn"
          onClick={onClose}
          aria-label="Close checkout"
        >
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="checkout-header">
          <span className="checkout-badge">
            <i className={`fa-solid ${plan.icon}`} /> {plan.name.toUpperCase()} SUBSCRIPTION
          </span>
          <h3 id="checkout-title">Complete your upgrade</h3>
          <div className="checkout-price">
            ₹{totalAmount}{' '}
            <span className="checkout-cycle-label">
              / {billingCycle === 'annual' ? 'year' : 'month'}
            </span>
          </div>
        </div>

        <div className="checkout-perks">
          <span>
            <i className="fa-solid fa-check" /> Stream up to {plan.bitrate}
          </span>
          <span>
            <i className="fa-solid fa-check" /> Cancel or switch anytime
          </span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="checkout-name">Account Holder Name</label>
            <input
              id="checkout-name"
              type="text"
              placeholder="Your full name"
              value={billingName}
              onChange={(e) => {
                setBillingName(e.target.value);
                setErrors((prev) => ({ ...prev, billingName: '' }));
              }}
              aria-invalid={Boolean(errors.billingName)}
            />
            {errors.billingName && <p className="form-error">{errors.billingName}</p>}
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <div className="payment-method-selector">
              {[
                { id: 'upi', label: 'UPI', icon: 'fa-mobile-screen' },
                { id: 'card', label: 'Card', icon: 'fa-credit-card' },
                { id: 'netbanking', label: 'NetBanking', icon: 'fa-building-columns' },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`pay-option ${method === opt.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    checked={method === opt.id}
                    onChange={() => {
                      setMethod(opt.id);
                      setErrors({});
                    }}
                  />
                  <i className={`fa-solid ${opt.icon}`} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {method === 'upi' && (
            <div className="form-group">
              <label htmlFor="checkout-upi">UPI ID</label>
              <input
                id="checkout-upi"
                type="text"
                placeholder="listener@okaxis"
                value={upiId}
                onChange={(e) => {
                  setUpiId(e.target.value);
                  setErrors((prev) => ({ ...prev, upiId: '' }));
                }}
                aria-invalid={Boolean(errors.upiId)}
              />
              {errors.upiId && <p className="form-error">{errors.upiId}</p>}
            </div>
          )}

          {method === 'card' && (
            <>
              <div className="form-group">
                <label htmlFor="checkout-card">Card Number (16 digits)</label>
                <input
                  id="checkout-card"
                  type="text"
                  maxLength={19}
                  placeholder="4111 2222 3333 4444"
                  value={cardNumber}
                  onChange={(e) => {
                    setCardNumber(e.target.value);
                    setErrors((prev) => ({ ...prev, cardNumber: '' }));
                  }}
                  aria-invalid={Boolean(errors.cardNumber)}
                />
                {errors.cardNumber && <p className="form-error">{errors.cardNumber}</p>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="checkout-expiry">Expiry</label>
                  <input
                    id="checkout-expiry"
                    type="text"
                    maxLength={5}
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => {
                      setExpiry(e.target.value);
                      setErrors((prev) => ({ ...prev, expiry: '' }));
                    }}
                    aria-invalid={Boolean(errors.expiry)}
                  />
                  {errors.expiry && <p className="form-error">{errors.expiry}</p>}
                </div>
                <div className="form-group">
                  <label htmlFor="checkout-cvv">CVV</label>
                  <input
                    id="checkout-cvv"
                    type="password"
                    maxLength={4}
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => {
                      setCvv(e.target.value);
                      setErrors((prev) => ({ ...prev, cvv: '' }));
                    }}
                    aria-invalid={Boolean(errors.cvv)}
                  />
                  {errors.cvv && <p className="form-error">{errors.cvv}</p>}
                </div>
              </div>
            </>
          )}

          {method === 'netbanking' && (
            <p className="checkout-netbanking-note">
              Simulated instant NetBanking authorization for demo checkout.
            </p>
          )}

          <button type="submit" className="btn-subtle-primary full-width" disabled={isProcessing}>
            {isProcessing ? 'Activating Plan...' : `Pay ₹${totalAmount} & Activate ${plan.name}`}
          </button>
          <p className="checkout-disclaimer">
            Academic project simulation — no real payment is charged.
          </p>
        </form>
      </div>
    </div>
  );
}

export default CheckoutModal;
