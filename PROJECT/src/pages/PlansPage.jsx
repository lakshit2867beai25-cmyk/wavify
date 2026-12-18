import React, { useState, useMemo } from 'react';
import { availablePlans } from '../data/plansData';
import { useAuth } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';

export { availablePlans };

function PlansPage() {
  const { currentUser, currentPlan, subscription, subscribeToPlan, cancelSubscription } = useAuth();
  const [billingCycle, setBillingCycle] = useState(subscription?.billingCycle || 'monthly');
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [notification, setNotification] = useState(null);

  const activePlanObj = useMemo(
    () =>
      availablePlans.find((p) => p.name.toLowerCase() === currentPlan.toLowerCase()) ||
      availablePlans[0],
    [currentPlan]
  );

  const showToast = (message) => {
    setNotification({ type: 'success', message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const handlePlanClick = (plan) => {
    if (plan.name.toLowerCase() === currentPlan.toLowerCase()) return;

    if (plan.monthlyPrice === 0) {
      cancelSubscription();
      showToast('Switched to the Free tier. Your subscription will not be billed.');
      return;
    }

    setCheckoutPlan(plan);
  };

  const handleCheckoutConfirm = (details) => {
    subscribeToPlan(details);
    setCheckoutPlan(null);
    showToast(
      `Welcome to ${details.planName}! Audio quality is now upgraded and active (${details.billingCycle}).`
    );
  };

  const renewalLabel = useMemo(() => {
    if (!subscription?.nextBillingDate || currentPlan === 'Free') return 'No billing scheduled';
    try {
      return new Date(subscription.nextBillingDate).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Next cycle';
    }
  }, [subscription, currentPlan]);

  return (
    <section className="view-section active plans-page">
      <div className="plans-container">
        {notification && (
          <div className="plans-toast-alert" role="alert">
            <i className="fa-solid fa-circle-check" />
            <span>{notification.message}</span>
            <button
              type="button"
              className="toast-close-btn"
              onClick={() => setNotification(null)}
              aria-label="Close notification"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        )}

        <div className="plans-hero-header">
          <div className="plans-hero-badge">
            <i className="fa-solid fa-crown" />
            <span>WAVIFY MEMBERSHIP</span>
          </div>
          <h1 className="plans-hero-title">
            Listen without <em className="serif-italic-accent">limits</em>.
          </h1>
          <p className="plans-hero-subtitle">
            Upgrade for higher bitrates, full lyrics, custom audio EQ presets, and offline downloads. Switch or cancel anytime.
          </p>
        </div>

        {/* Active Subscription Status Card */}
        <div className="current-plan-status-card">
          <div className="status-card-content">
            <div className="status-card-icon-wrap">
              <i className={`fa-solid ${activePlanObj.icon}`} />
            </div>
            <div className="status-card-details">
              <div className="status-card-badge-row">
                <span className="live-status-pill">
                  <span className="pulsing-green-dot" /> ACTIVE PLAN
                </span>
                <span className="plan-name-tag">{activePlanObj.bitrate}</span>
              </div>
              <h2 className="status-card-heading">
                Current Tier: <strong>{currentPlan}</strong>
              </h2>
              <p className="status-card-description">
                {currentPlan === 'Free'
                  ? 'Ad-supported 128 kbps streaming. Upgrade anytime to unlock full lyrics, EQ, and offline mode.'
                  : `Billed ${subscription?.billingCycle || 'monthly'} via ${
                      subscription?.paymentMethod || 'UPI'
                    } · Next renewal: ${renewalLabel}`}
              </p>
            </div>
          </div>

          <div className="status-card-meta">
            <div className="meta-price-box">
              <span className="meta-price-label">CURRENT RATE</span>
              <span className="meta-price-value">
                {activePlanObj.monthlyPrice === 0
                  ? 'Free'
                  : `₹${
                      subscription?.billingCycle === 'annual'
                        ? activePlanObj.annualMonthlyPrice
                        : activePlanObj.monthlyPrice
                    }/mo`}
              </span>
            </div>
            {currentPlan !== 'Free' && (
              <button
                type="button"
                className="btn-cancel-sub"
                onClick={() => {
                  cancelSubscription();
                  showToast('Subscription downgraded to Free.');
                }}
              >
                Cancel Subscription
              </button>
            )}
          </div>
        </div>

        {/* Monthly / Annual Billing Toggle */}
        <div className="billing-cycle-wrapper">
          <div className="billing-cycle-pill" role="group" aria-label="Billing cycle">
            <button
              type="button"
              className={`billing-cycle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              className={`billing-cycle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
              onClick={() => setBillingCycle('annual')}
            >
              Annual Billing <span className="discount-tag">SAVE 20%</span>
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="plans-cards-grid">
          {availablePlans.map((plan) => {
            const isCurrent = plan.name.toLowerCase() === currentPlan.toLowerCase();
            const displayPrice =
              billingCycle === 'annual' ? plan.annualMonthlyPrice : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`plan-card ${plan.isPopular ? 'popular-card' : ''} ${
                  isCurrent ? 'active-plan-card' : ''
                }`}
              >
                {isCurrent && (
                  <div className="plan-floating-badge active-badge">
                    <i className="fa-solid fa-check" /> CURRENT PLAN
                  </div>
                )}
                {!isCurrent && plan.isPopular && (
                  <div className="plan-floating-badge popular-badge">
                    <i className="fa-solid fa-star" /> RECOMMENDED
                  </div>
                )}

                <div className="plan-card-header">
                  <div className="plan-card-icon-title">
                    <div className="plan-icon-bubble" style={{ color: plan.accentColor }}>
                      <i className={`fa-solid ${plan.icon}`} />
                    </div>
                    <div>
                      <h3 className="plan-name">{plan.name}</h3>
                      <span className="plan-category-badge">{plan.badge}</span>
                    </div>
                  </div>
                  <p className="plan-description">{plan.tagline}</p>
                </div>

                <div className="plan-price-row">
                  {displayPrice === 0 ? (
                    <div className="price-stack">
                      <span className="price-amount">Free</span>
                      <span className="price-period">Forever</span>
                    </div>
                  ) : (
                    <div className="price-stack">
                      <span className="price-currency">₹</span>
                      <span className="price-amount">{displayPrice}</span>
                      <span className="price-period">/ month</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`plan-action-btn ${
                    isCurrent
                      ? 'btn-current-plan'
                      : plan.isPopular
                      ? 'btn-popular-plan'
                      : 'btn-standard-plan'
                  }`}
                  disabled={isCurrent}
                  onClick={() => handlePlanClick(plan)}
                >
                  {isCurrent ? (
                    <>
                      <i className="fa-solid fa-circle-check" /> Current Plan
                    </>
                  ) : (
                    <>
                      {plan.monthlyPrice === 0 ? 'Switch to Free' : `Subscribe to ${plan.name}`}
                      <i className="fa-solid fa-arrow-right" />
                    </>
                  )}
                </button>

                <div className="plan-divider" />

                <div className="plan-features-section">
                  <span className="features-section-title">WHAT'S INCLUDED:</span>
                  <ul className="plan-features-list">
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className={`feature-item ${feature.included ? 'included' : 'not-included'}`}
                      >
                        <i
                          className={`fa-solid ${
                            feature.included ? 'fa-check feature-check' : 'fa-xmark feature-cross'
                          }`}
                        />
                        <span className="feature-text">{feature.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Feature Comparison */}
        <div className="comparison-section">
          <div className="comparison-header">
            <h2 className="comparison-title">Plan Comparison</h2>
            <p className="comparison-subtitle">
              See exactly what unlocks in the player and library with each subscription tier.
            </p>
          </div>

          <div className="comparison-table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Free</th>
                  <th>Plus</th>
                  <th className="highlight-col">Pro</th>
                  <th>Studio Hi-Fi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Streaming Bitrate</td>
                  <td>128 kbps</td>
                  <td>256 kbps</td>
                  <td className="highlight-col">320 kbps</td>
                  <td>24-bit FLAC</td>
                </tr>
                <tr>
                  <td>Full Lyrics Drawer</td>
                  <td>Preview only</td>
                  <td>Full</td>
                  <td className="highlight-col">Full</td>
                  <td>Full</td>
                </tr>
                <tr>
                  <td>Offline Saved Tracks</td>
                  <td>None</td>
                  <td>Up to 50</td>
                  <td className="highlight-col">Unlimited</td>
                  <td>Unlimited</td>
                </tr>
                <tr>
                  <td>Audio Equalizer Presets</td>
                  <td>Balanced only</td>
                  <td>Balanced only</td>
                  <td className="highlight-col">All 4 Presets</td>
                  <td>All 4 Presets</td>
                </tr>
                <tr>
                  <td>Ad-Free Listening</td>
                  <td>No</td>
                  <td>Yes</td>
                  <td className="highlight-col">Yes</td>
                  <td>Yes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="pricing-faq-wrap">
          <h2 className="faq-title text-center">Frequently Asked Questions</h2>
          <div className="faq-accordion">
            <details className="faq-item">
              <summary>How do subscription features reflect in the app?</summary>
              <p>
                Once you upgrade, the player immediately reflects your tier bitrate (up to 24-bit FLAC), unlocks full lyrics in the Now Playing drawer, enables offline saving in Your Library, and unlocks custom Audio EQ presets on Pro and Studio Hi-Fi.
              </p>
            </details>
            <details className="faq-item">
              <summary>Can I cancel or downgrade back to Free anytime?</summary>
              <p>
                Yes. Click "Cancel Subscription" in the active plan card or choose "Switch to Free" anytime with zero lock-in.
              </p>
            </details>
            <details className="faq-item">
              <summary>Does Annual Billing save money?</summary>
              <p>
                Yes, switching the billing toggle to Annual applies a 20% discount across Plus, Pro, and Studio Hi-Fi plans.
              </p>
            </details>
          </div>
        </div>
      </div>

      <CheckoutModal
        plan={checkoutPlan}
        billingCycle={billingCycle}
        defaultName={currentUser?.name}
        onClose={() => setCheckoutPlan(null)}
        onConfirm={handleCheckoutConfirm}
      />
    </section>
  );
}

export default PlansPage;
